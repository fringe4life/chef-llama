import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { RuleTester } from "eslint";

import rule, { DEFAULT_OWNED } from "./owned-conditional.mjs";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

async function optional(moduleName) {
  try {
    const loaded = await import(moduleName);
    return loaded.default ?? loaded;
  } catch {
    return undefined;
  }
}

const owned = (property) => ({
  messageId: "ownedConditional",
  data: { property, container: "prefers-reduced-motion" },
});

new RuleTester({ languageOptions: { ecmaVersion: 2024, sourceType: "module" } }).run(
  "owned-conditional on stylex.create",
  rule,
  {
    valid: [
      {
        name: "a module-scope duration on a token is the normal case, and is what the base override is designed to reach",
        code: `stylex.create({ root: {
          transitionProperty: 'opacity',
          transitionDuration: 'var(--duration-quick)',
          transitionTimingFunction: 'var(--ease-glide)',
        } })`,
      },
      {
        name: "a no-preference wrapper is a choice, not a duplicate, because enabling motion only when it is welcome is deliberate",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: no-preference)': { transitionDuration: 'var(--duration-base)' },
        } })`,
      },
      {
        name: "the escape valve: narrowing transitionProperty inside reduce is how opacity survives while the travel is dropped",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { transitionProperty: 'opacity' },
        } })`,
      },
      {
        name: "easing is not owned, because Motion keeps the easing and drops the travel",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { transitionTimingFunction: 'var(--ease-linear)' },
        } })`,
      },
      {
        name: "non-motion declarations are not this rule's business",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': {
            inlineSize: '100%',
            opacity: 1,
            display: 'block',
            animationName: 'none',
          },
        } })`,
      },
      {
        name: "other media queries and other containers are untouched",
        code: `stylex.create({ root: {
          '@media (prefers-contrast: more)': { transitionDuration: 'var(--duration-base)' },
          '@media (width >= 48rem)': { animationDuration: 'var(--duration-slow)' },
          '@container (inline-size >= 21rem)': { transitionDelay: 'var(--duration-tick)' },
        } })`,
      },
      {
        name: "a style object outside stylex.create is out of scope",
        code: `const shared = { '@media (prefers-reduced-motion: reduce)': { transitionDuration: '1ms' } };`,
      },
      {
        name: "another toolkit's create is not StyleX",
        code: `styles.create({ root: { '@media (prefers-reduced-motion: reduce)': { transitionDuration: '1ms' } } })`,
      },
      {
        name: "a spread inside the owned container hides its keys from static analysis",
        code: `stylex.create({ root: { '@media (prefers-reduced-motion: reduce)': { ...reduced } } })`,
      },
      {
        name: "create with no argument does not throw",
        code: `stylex.create()`,
      },
      {
        name: "allow restores one property to components",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { transitionDuration: 'var(--duration-tick)' },
        } })`,
        options: [{ allow: ["transitionDuration"] }],
      },
      {
        name: "a narrowed property list leaves the rest alone",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { transitionDuration: 'var(--duration-tick)' },
        } })`,
        options: [{ properties: ["animationDuration", "animationIterationCount"] }],
      },
      {
        name: "the container is a parameter, so a reduce block is legal when another container is owned",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { transitionDuration: 'var(--duration-tick)' },
        } })`,
        options: [{ container: "prefers-contrast" }],
      },
    ],

    invalid: [
      {
        name: "a duration inside the reduce block duplicates the base layer",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { transitionDuration: 'var(--duration-base)' },
        } })`,
        errors: [owned("transitionDuration")],
      },
      {
        name: "the transition shorthand carries a duration, so it is owned too",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { transition: 'opacity var(--duration-base)' },
        } })`,
        errors: [owned("transition")],
      },
      {
        name: "animation duration and iteration count are both owned, because 0.01ms in an infinite loop is a flicker",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': {
            animationDuration: 'var(--duration-slow)',
            animationIterationCount: 'infinite',
          },
        } })`,
        errors: [owned("animationDuration"), owned("animationIterationCount")],
      },
      {
        name: "a delay withholds the change just as a duration does",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { transitionDelay: 'var(--duration-slow)' },
        } })`,
        errors: [owned("transitionDelay")],
      },
      {
        name: "a reduce block nested inside a pseudo-class is still in scope",
        code: `stylex.create({ root: {
          ':hover': { '@media (prefers-reduced-motion: reduce)': { transitionDuration: 'var(--duration-tick)' } },
        } })`,
        errors: [owned("transitionDuration")],
      },
      {
        name: "a pseudo-class nested inside the reduce block is still in scope",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': { ':hover': { transitionDuration: 'var(--duration-tick)' } },
        } })`,
        errors: [owned("transitionDuration")],
      },
      {
        name: "a second at-rule inside the reduce block does not escape it",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': {
            '@media (width >= 48rem)': { transitionDuration: 'var(--duration-base)' },
          },
        } })`,
        errors: [owned("transitionDuration")],
      },
      {
        name: "the unspaced spelling is the same query",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion:reduce)': { transitionDuration: 'var(--duration-base)' },
        } })`,
        errors: [owned("transitionDuration")],
      },
      {
        name: "the boolean form matches reduce, since it is true for every value except no-preference",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion)': { transitionDuration: 'var(--duration-base)' },
        } })`,
        errors: [owned("transitionDuration")],
      },
      {
        name: "a compound query still contains the owned feature",
        code: `stylex.create({ root: {
          '@media screen and (prefers-reduced-motion: reduce)': { animation: 'settle var(--duration-slow)' },
        } })`,
        errors: [owned("animation")],
      },
      {
        name: "two declarations in one owned block report twice",
        code: `stylex.create({ root: {
          '@media (prefers-reduced-motion: reduce)': {
            transitionDuration: 'var(--duration-quick)',
            animationIterationCount: 'infinite',
          },
        } })`,
        errors: [owned("transitionDuration"), owned("animationIterationCount")],
      },
      {
        name: "an owned container named by option",
        code: `stylex.create({ root: {
          '@media (prefers-contrast: more)': { transitionDuration: 'var(--duration-base)' },
        } })`,
        options: [{ container: "prefers-contrast" }],
        errors: [
          {
            messageId: "ownedConditional",
            data: { property: "transitionDuration", container: "prefers-contrast" },
          },
        ],
      },
    ],
  },
);

const tsParser = await optional("@typescript-eslint/parser");
const svelteParser = await optional("svelte-eslint-parser");

if (svelteParser) {
  new RuleTester({
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      parser: svelteParser,
      parserOptions: { parser: tsParser ?? undefined },
    },
  }).run("owned-conditional in a .svelte component", rule, {
    valid: [
      {
        name: "a component that fades and slides under reduce narrows the property instead of setting a duration",
        filename: "Toast.svelte",
        code: `<script lang="ts">
	import * as stylex from '@stylexjs/stylex';
	const styles = stylex.create({
		toast: {
			transitionProperty: 'opacity, transform',
			transitionDuration: 'var(--duration-quick)',
			'@media (prefers-reduced-motion: reduce)': { transitionProperty: 'opacity' }
		}
	});
</script>
<div {...stylex.props(styles.toast)}>Saved</div>`,
      },
    ],
    invalid: [
      {
        name: "a component that re-declares the duration inside reduce is caught in the script block",
        filename: "Toast.svelte",
        code: `<script lang="ts">
	import * as stylex from '@stylexjs/stylex';
	const styles = stylex.create({
		toast: { '@media (prefers-reduced-motion: reduce)': { transitionDuration: 'var(--duration-tick)' } }
	});
</script>
<div {...stylex.props(styles.toast)}>Saved</div>`,
        errors: [owned("transitionDuration")],
      },
    ],
  });
} else {
  it.skip("Svelte fixture needs svelte-eslint-parser");
}

describe("the owned set is the token override, and nothing wider", () => {
  it("owns the seven duration-bearing properties", () => {
    assert.deepEqual(DEFAULT_OWNED.toSorted(), [
      "animation",
      "animationDelay",
      "animationDuration",
      "animationIterationCount",
      "transition",
      "transitionDelay",
      "transitionDuration",
    ]);
  });

  it("leaves the properties that could honour opacity-survives to components", () => {
    for (const property of [
      "transitionProperty",
      "transitionTimingFunction",
      "animationTimingFunction",
      "animationName",
    ]) {
      assert.equal(DEFAULT_OWNED.includes(property), false, `${property} must stay legal`);
    }
  });

  it("does not claim scroll-behavior, which is global-only and belongs to a different rule", () => {
    assert.equal(DEFAULT_OWNED.includes("scrollBehavior"), false);
  });
});
