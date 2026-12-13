import { PROPERTY_PAIRS, VALUE_PAIRS } from "./logical-map.mjs";

const CONTAINER_KEYS = /^[:@&]/;

function staticKey(key) {
  if (key.type === "Identifier") return key.name;
  if (key.type === "Literal" && typeof key.value === "string") return key.value;
  return null;
}

const rule = {
  meta: {
    type: "suggestion",
    hasSuggestions: true,
    defaultOptions: [{ allowProperties: [], allowValues: [] }],
    schema: [
      {
        type: "object",
        properties: {
          allowProperties: { type: "array", items: { type: "string" }, uniqueItems: true },
          allowValues: { type: "array", items: { type: "string" }, uniqueItems: true },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      property: "Use {{logical}} instead of {{physical}}.",
      value: "Use {{logical}} instead of {{physical}} for {{property}}.",
    },
  },

  create(context) {
    const allowProperties = new Set(context.options[0]?.allowProperties ?? []);
    const allowValues = new Set(context.options[0]?.allowValues ?? []);

    function reportProperty(prop, name, logical) {
      context.report({
        node: prop.key,
        messageId: "property",
        data: { physical: name, logical },
        suggest:
          prop.key.type === "Identifier" && prop.key.name === name
            ? [
                {
                  messageId: "property",
                  data: { physical: name, logical },
                  fix: (fixer) => fixer.replaceText(prop.key, logical),
                },
              ]
            : [],
      });
    }

    function checkValue(prop, name, valueMap) {
      if (prop.value.type !== "Literal" || typeof prop.value.value !== "string") return;
      if (allowValues.has(prop.value.value)) return;
      const logical = valueMap[prop.value.value];
      if (!logical) return;
      context.report({
        node: prop.value,
        messageId: "value",
        data: { physical: prop.value.value, logical, property: name },
      });
    }

    function checkStyleObject(node) {
      for (const prop of node.properties) {
        if (prop.type !== "Property" || prop.computed) continue;
        const name = staticKey(prop.key);
        if (name === null) continue;

        if (CONTAINER_KEYS.test(name)) {
          if (prop.value.type === "ObjectExpression") checkStyleObject(prop.value);
          continue;
        }

        const logical = PROPERTY_PAIRS[name];
        if (logical && !allowProperties.has(name)) {
          reportProperty(prop, name, logical);
          continue;
        }

        const valueMap = VALUE_PAIRS[name];
        if (valueMap) checkValue(prop, name, valueMap);
      }
    }

    return {
      CallExpression(node) {
        const { callee } = node;
        if (callee.type !== "MemberExpression" || callee.computed) return;
        if (callee.object.type !== "Identifier" || callee.object.name !== "stylex") return;
        if (callee.property.type !== "Identifier" || callee.property.name !== "create") return;

        const styles = node.arguments[0];
        if (styles?.type !== "ObjectExpression") return;

        for (const entry of styles.properties) {
          if (entry.type !== "Property") continue;
          if (entry.value.type === "ObjectExpression") checkStyleObject(entry.value);
        }
      },
    };
  },
};

export default rule;
