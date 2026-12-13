export const DEFAULT_CONTAINER = "prefers-reduced-motion";

export const DEFAULT_OWNED = [
  "transition",
  "transitionDuration",
  "transitionDelay",
  "animation",
  "animationDuration",
  "animationDelay",
  "animationIterationCount",
];

const NOT_OWNED = /no-preference/;
const CONTAINER_KEY = /^@/;
const SELECTOR_KEY = /^[:&]/;

function staticKey(key) {
  if (key.type === "Identifier") return key.name;
  if (key.type === "Literal" && typeof key.value === "string") return key.value;
  return null;
}

const rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Forbid a component from setting a duration inside a container the base layer owns",
    },
    schema: [
      {
        type: "object",
        properties: {
          container: { type: "string" },
          properties: { type: "array", items: { type: "string" }, uniqueItems: true },
          allow: { type: "array", items: { type: "string" }, uniqueItems: true },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      ownedConditional:
        "{{property}} is owned by the {{container}} block in the base layer. Delete it, or disable this line with a reason.",
    },
  },

  create(context) {
    const options = context.options[0] ?? {};
    const source = options.container ?? DEFAULT_CONTAINER;
    const container = new RegExp(source);
    const allow = new Set(options.allow ?? []);
    const owned = new Set((options.properties ?? DEFAULT_OWNED).filter((p) => !allow.has(p)));

    function isOwnedContainer(key) {
      if (!CONTAINER_KEY.test(key) || !container.test(key)) return false;
      return !NOT_OWNED.test(key);
    }

    function walk(node, insideOwned) {
      for (const prop of node.properties) {
        if (prop.type !== "Property" || prop.computed) continue;
        const name = staticKey(prop.key);
        if (name === null) continue;

        if (CONTAINER_KEY.test(name)) {
          if (prop.value.type === "ObjectExpression") {
            walk(prop.value, insideOwned || isOwnedContainer(name));
          }
          continue;
        }

        if (SELECTOR_KEY.test(name)) {
          if (prop.value.type === "ObjectExpression") walk(prop.value, insideOwned);
          continue;
        }

        if (insideOwned && owned.has(name)) {
          context.report({
            node: prop.key,
            messageId: "ownedConditional",
            data: { property: name, container: source },
          });
        }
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
          if (entry.value.type === "ObjectExpression") walk(entry.value, false);
        }
      },
    };
  },
};

export default rule;
