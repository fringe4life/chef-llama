import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { Linter, RuleTester } from "eslint";

import rule from "./prefer-logical-properties.mjs";
import {
  ABOVE_FLOOR,
  NO_LOGICAL_FORM,
  PROPERTY_PAIRS,
  VALUE_PAIRS,
} from "./logical-map.mjs";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const flat = { languageOptions: { ecmaVersion: 2024, sourceType: "module" } };

const renamed = (physical, logical) => ({
  messageId: "property",
  data: { physical, logical },
  suggestions: 1,
});

const keyword = (physical, logical, property) => ({
  messageId: "value",
  data: { physical, logical, property },
});

async function optional(moduleName) {
  try {
    const loaded = await import(moduleName);
    return loaded.default ?? loaded;
  } catch {
    return undefined;
  }
}

const base = new RuleTester(flat);

base.run("prefer-logical-properties on stylex.create", rule, {
  valid: [
    {
      name: "logical longhands are already correct and nothing is invented",
      code: `stylex.create({ root: {
        marginInlineStart: 8,
        paddingBlockEnd: 4,
        insetInlineStart: 0,
        borderInlineStartWidth: 1,
        inlineSize: 240,
        blockSize: 48,
        minInlineSize: 0,
        maxBlockSize: 400,
        scrollMarginBlockStart: 8,
      } })`,
    },
    {
      name: "overflow-x and overflow-y stay physical: the logical pair lands at Chrome 135 and Safari 26",
      code: `stylex.create({ root: { overflowX: 'auto', overflowY: 'clip' } })`,
    },
    {
      name: "overscroll-behavior-x and -y stay physical: the logical pair is partial in all three engines",
      code: `stylex.create({ root: { overscrollBehaviorX: 'contain', overscrollBehaviorY: 'none' } })`,
    },
    {
      name: "no logical form exists for shadow, transform, background, object, clip, mask, border-image, ratio, leading or tracking",
      code: `stylex.create({ root: {
        boxShadow: '0 1px 0 var(--border)',
        transform: 'translateX(-50%)',
        transformOrigin: 'center',
        background: 'var(--background)',
        backgroundImage: 'linear-gradient(to right, red, blue)',
        backgroundPosition: 'center',
        objectPosition: 'center',
        objectFit: 'cover',
        clipPath: 'inset(0)',
        shapeOutside: 'circle(50%)',
        maskPosition: 'center',
        borderImage: 'none',
        borderImageSlice: 1,
        aspectRatio: '16 / 9',
        lineHeight: 'var(--leading-body)',
        letterSpacing: 'var(--tracking-caps)',
      } })`,
    },
    {
      name: "physical shorthands are invisible to a property-name rule, which is the known hole",
      code: `stylex.create({ root: {
        margin: '8px 0',
        padding: '4px 8px',
        borderRadius: '4px 4px 0 0',
        borderWidth: 1,
        borderLeft: '1px solid var(--border)',
        inset: 0,
      } })`,
    },
    {
      name: "caption-side top and bottom already mean block-start and block-end",
      code: `stylex.create({ root: { captionSide: 'top' } })`,
    },
    {
      name: "another toolkit's create is not StyleX",
      code: `styles.create({ root: { marginLeft: 8, width: 10 } })`,
    },
    {
      name: "a style object that is not passed to stylex.create is out of scope",
      code: `const shared = { marginLeft: 8, top: 0 };`,
    },
    {
      name: "defineVars declares token values, not CSS properties",
      code: `stylex.defineVars({ '--space-1': '4px', '--radius': '8px' })`,
    },
    {
      name: "defineConsts declares constants, not CSS properties",
      code: `stylex.defineConsts({ breakpointWide: '48rem', columns: 4 })`,
    },
    {
      name: "createTheme keys are token names, not CSS properties",
      code: `stylex.createTheme(tokens, { accent: 'light-dark(red, blue)' })`,
    },
    {
      name: "computed keys cannot be resolved statically and do not throw",
      code: `const key = 'marginLeft'; stylex.create({ root: { [key]: 8 } })`,
    },
    {
      name: "a spread entry hides its keys from static analysis",
      code: `stylex.create({ root: { ...base, marginInlineStart: 8 } })`,
    },
    {
      name: "create with no argument does not throw",
      code: `stylex.create()`,
    },
    {
      name: "create with an opaque argument does not throw",
      code: `stylex.create(makeStyles())`,
    },
    {
      name: "props and attrs calls carry no style object",
      code: `stylex.props(styles.root); stylex.attrs(styles.root);`,
    },
    {
      name: "hyphenated keys are not StyleX spelling, so the map does not claim them",
      code: `stylex.create({ root: { 'margin-left': 8 } })`,
    },
    {
      name: "allowProperties exempts a physical property",
      code: `stylex.create({ root: { marginLeft: 8 } })`,
      options: [{ allowProperties: ["marginLeft"] }],
    },
    {
      name: "allowValues exempts a physical keyword",
      code: `stylex.create({ root: { textAlign: 'left' } })`,
      options: [{ allowValues: ["left"] }],
    },
  ],

  invalid: [
    {
      name: "margin-left is rewritten to margin-inline-start, with a suggestion",
      code: `stylex.create({ root: { marginLeft: 8 } })`,
      errors: [
        {
          messageId: "property",
          data: { physical: "marginLeft", logical: "marginInlineStart" },
          suggestions: [
            {
              messageId: "property",
              data: { physical: "marginLeft", logical: "marginInlineStart" },
              output: `stylex.create({ root: { marginInlineStart: 8 } })`,
            },
          ],
        },
      ],
    },
    {
      name: "width and height both report",
      code: `stylex.create({ root: { width: 240, height: 48 } })`,
      errors: [renamed("width", "inlineSize"), renamed("height", "blockSize")],
    },
    {
      name: "the four offsets map to the four inset longhands",
      code: `stylex.create({ root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } })`,
      errors: [
        renamed("top", "insetBlockStart"),
        renamed("left", "insetInlineStart"),
        renamed("right", "insetInlineEnd"),
        renamed("bottom", "insetBlockEnd"),
      ],
    },
    {
      name: "physical border radii map to the corner pairs",
      code: `stylex.create({ root: { borderTopLeftRadius: 4, borderBottomRightRadius: 4 } })`,
      errors: [
        renamed("borderTopLeftRadius", "borderStartStartRadius"),
        renamed("borderBottomRightRadius", "borderEndEndRadius"),
      ],
    },
    {
      name: "per-side border width and style map to block and inline sides",
      code: `stylex.create({ root: { borderLeftWidth: 1, borderBottomStyle: 'solid' } })`,
      errors: [
        renamed("borderLeftWidth", "borderInlineStartWidth"),
        renamed("borderBottomStyle", "borderBlockEndStyle"),
      ],
    },
    {
      name: "min and max size map to inline and block",
      code: `stylex.create({ root: { minWidth: 0, maxHeight: 400 } })`,
      errors: [renamed("minWidth", "minInlineSize"), renamed("maxHeight", "maxBlockSize")],
    },
    {
      name: "scroll margin and scroll padding map per side",
      code: `stylex.create({ root: { scrollMarginTop: 8, scrollPaddingLeft: 16 } })`,
      errors: [
        renamed("scrollMarginTop", "scrollMarginBlockStart"),
        renamed("scrollPaddingLeft", "scrollPaddingInlineStart"),
      ],
    },
    {
      name: "text-align left and right map to start and end",
      code: `stylex.create({ root: { textAlign: 'left' }, cell: { textAlign: 'right' } })`,
      errors: [keyword("left", "start", "textAlign"), keyword("right", "end", "textAlign")],
    },
    {
      name: "float and clear keywords map to inline-start and inline-end",
      code: `stylex.create({ root: { float: 'left', clear: 'right' } })`,
      errors: [keyword("left", "inline-start", "float"), keyword("right", "inline-end", "clear")],
    },
    {
      name: "resize keywords map to inline and block",
      code: `stylex.create({ root: { resize: 'vertical' } })`,
      errors: [keyword("vertical", "block", "resize")],
    },
    {
      name: "a pseudo-class container is walked into",
      code: `stylex.create({ root: { ':hover': { paddingRight: 4 } } })`,
      errors: [renamed("paddingRight", "paddingInlineEnd")],
    },
    {
      name: "an at-rule inside a pseudo-class container is walked into",
      code: `stylex.create({ root: { ':hover': { '@media (width >= 48rem)': { marginInlineEnd: 0, paddingTop: 2 } } } })`,
      errors: [renamed("paddingTop", "paddingBlockStart")],
    },
    {
      name: "every named style in one create is checked",
      code: `stylex.create({ root: { top: 0 }, button: { paddingTop: 8, ':focus-visible': { outlineOffset: 2 } } })`,
      errors: [renamed("top", "insetBlockStart"), renamed("paddingTop", "paddingBlockStart")],
    },
    {
      name: "a computed style name hides the name, not its declarations",
      code: `const name = 'root'; stylex.create({ [name]: { marginLeft: 8 } })`,
      errors: [renamed("marginLeft", "marginInlineStart")],
    },
  ],
});

const tsParser = await optional("@typescript-eslint/parser");
const svelteParser = await optional("svelte-eslint-parser");

if (tsParser) {
  new RuleTester({
    languageOptions: { ecmaVersion: 2024, sourceType: "module", parser: tsParser },
  }).run("prefer-logical-properties in a .ts theme module", rule, {
    valid: [
      {
        name: "a typed logical style object is clean",
        filename: "tokens.stylex.ts",
        code: `import * as stylex from '@stylexjs/stylex';
export const styles = stylex.create({ root: { inlineSize: 'var(--page-measure)' } });`,
      },
    ],
    invalid: [
      {
        name: "a physical width inside satisfies is still caught",
        filename: "reset.stylex.ts",
        code: `import * as stylex from '@stylexjs/stylex';
export const styles = stylex.create({ root: { width: 240 } }) satisfies Record<string, unknown>;`,
        errors: [renamed("width", "inlineSize")],
      },
    ],
  });
} else {
  it.skip("TypeScript fixture needs @typescript-eslint/parser");
}

if (svelteParser) {
  new RuleTester({
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      parser: svelteParser,
      parserOptions: { parser: tsParser ?? undefined },
    },
  }).run("prefer-logical-properties in a .svelte component", rule, {
    valid: [
      {
        name: "a component that composes logical longhands is clean",
        filename: "Chip.svelte",
        code: `<script lang="ts">
	import * as stylex from '@stylexjs/stylex';
	const styles = stylex.create({ chip: { paddingInline: 12, marginBlockEnd: 4 } });
</script>
<span {...stylex.props(styles.chip)}>Diet</span>`,
      },
    ],
    invalid: [
      {
        name: "a component that reaches for physical longhands is caught from inside the script block",
        filename: "Chip.svelte",
        code: `<script lang="ts">
	import * as stylex from '@stylexjs/stylex';
	const styles = stylex.create({ chip: { marginLeft: 8, textAlign: 'left' } });
</script>
<span {...stylex.props(styles.chip)}>Diet</span>`,
        errors: [renamed("marginLeft", "marginInlineStart"), keyword("left", "start", "textAlign")],
      },
    ],
  });
} else {
  it.skip("Svelte fixture needs svelte-eslint-parser");
}

describe("the map agrees with the floor", () => {
  it("no property without a logical form is ever mapped", () => {
    for (const name of NO_LOGICAL_FORM) {
      assert.equal(PROPERTY_PAIRS[name], undefined, `${name} must not be mapped`);
    }
  });

  it("logical names above the floor are never suggested as a replacement", () => {
    const suggested = new Set(Object.values(PROPERTY_PAIRS));
    for (const name of ABOVE_FLOOR) {
      assert.equal(suggested.has(name), false, `${name} must not be suggested`);
    }
  });

  it("every mapped name is a key StyleX can express in camelCase", () => {
    for (const [physical, logical] of Object.entries(PROPERTY_PAIRS)) {
      assert.doesNotMatch(physical, /-/, `${physical} is not a StyleX key`);
      assert.doesNotMatch(logical, /-/, `${logical} is not a StyleX key`);
    }
  });

  it("counts the pairs so growth is visible", () => {
    assert.equal(Object.keys(PROPERTY_PAIRS).length, 44);
    assert.equal(Object.keys(VALUE_PAIRS).length, 4);
  });
});

const eslintCss = await optional("@eslint/css");
const vanillaExtract = await optional("@antebudimir/eslint-plugin-vanilla-extract");

const cssConfig = [
  {
    files: ["**/*.css"],
    language: "css/css",
    plugins: { css: eslintCss },
    rules: { "css/prefer-logical-properties": "error" },
  },
];

describe("effectiveness of the rules that already exist", () => {
  it("@eslint/css reports physical declarations in a stylesheet", { skip: !eslintCss }, () => {
    const messages = new Linter().verify(`a { margin-left: 4px; }`, cssConfig, {
      filename: "tokens.css",
    });
    const hits = messages.filter((m) => m.ruleId === "css/prefer-logical-properties");
    assert.equal(hits.length, 1);
    assert.match(hits[0].message, /margin-inline-start/);
  });

  it("@eslint/css suggests overflow-inline for overflow-x, which two of three engines lack at the floor", { skip: !eslintCss }, () => {
    const messages = new Linter().verify(`a { overflow-x: auto; }`, cssConfig, {
      filename: "tokens.css",
    });
    const hits = messages.filter((m) => m.ruleId === "css/prefer-logical-properties");
    assert.equal(hits.length, 1);
    assert.match(hits[0].message, /overflow-inline/);
  });

  it("@eslint/css cannot reach a stylex.create object", { skip: !eslintCss }, () => {
    const messages = new Linter().verify(
      `const styles = stylex.create({ root: { marginLeft: 8, width: 240 } });`,
      [
        {
          files: ["**/*.css", "**/*.ts"],
          language: "css/css",
          plugins: { css: eslintCss },
          rules: { "css/prefer-logical-properties": "error" },
        },
      ],
      { filename: "reset.stylex.ts" },
    );
    assert.equal(messages.filter((m) => m.ruleId === "css/prefer-logical-properties").length, 0);
  });

  it("vanilla-extract's prefer-logical-properties has no hook into stylex.create", { skip: !vanillaExtract }, () => {
    const messages = new Linter().verify(
      `const styles = stylex.create({ root: { marginLeft: 8, paddingTop: 4 } });`,
      [
        {
          files: ["**/*.js"],
          languageOptions: { ecmaVersion: 2024, sourceType: "module" },
          plugins: { "vanilla-extract": vanillaExtract },
          rules: { "vanilla-extract/prefer-logical-properties": "error" },
        },
      ],
      { filename: "styles.js" },
    );
    assert.equal(messages.length, 0);
  });

  it("the same vanilla-extract rule does fire on its own style() call", { skip: !vanillaExtract }, () => {
    const messages = new Linter().verify(
      `import { style } from '@vanilla-extract/css';
export const x = style({ marginLeft: 8 });`,
      [
        {
          files: ["**/*.js"],
          languageOptions: { ecmaVersion: 2024, sourceType: "module" },
          plugins: { "vanilla-extract": vanillaExtract },
          rules: { "vanilla-extract/prefer-logical-properties": "error" },
        },
      ],
      { filename: "styles.js" },
    );
    assert.equal(messages.length, 1);
  });
});

const stylexPlugin = await optional("@stylexjs/eslint-plugin");

const propLimitConfig = (propLimits) => [
  {
    files: ["**/*.js"],
    languageOptions: { ecmaVersion: 2024, sourceType: "module" },
    plugins: { "@stylexjs": stylexPlugin },
    rules: { "@stylexjs/valid-styles": ["error", { propLimits }] },
  },
];

const limited = (value) => `import * as stylex from '@stylexjs/stylex';
const styles = stylex.create({ root: { marginLeft: ${value} } });`;

const rename = { marginLeft: { limit: null, reason: "Use marginInlineStart instead." } };

describe("what propLimits already does, which is the bar the custom rule has to clear", () => {
  it("limit null bans the property and prints the reason as the message", { skip: !stylexPlugin }, () => {
    const messages = new Linter().verify(limited(8), propLimitConfig(rename), {
      filename: "styles.js",
    });
    assert.equal(messages.length, 1);
    assert.match(messages[0].message, /marginInlineStart/);
  });

  it("limit null is a real ban: a CSS-wide keyword is rejected too", { skip: !stylexPlugin }, () => {
    const messages = new Linter().verify(limited("'initial'"), propLimitConfig(rename), {
      filename: "styles.js",
    });
    assert.equal(messages.length, 1);
  });

  it("an empty array is not a ban: initial passes through it", { skip: !stylexPlugin }, () => {
    const messages = new Linter().verify(
      limited("'initial'"),
      propLimitConfig({ marginLeft: { limit: [] } }),
      { filename: "styles.js" },
    );
    assert.equal(messages.length, 0);
  });
});
