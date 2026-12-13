import { describe, expect, it } from 'vitest';
import {
  ROOT_AGENTS_MAX,
  decisionLinkErrors,
  headingIds,
  headingSlug,
  localMarkdownLinkErrors,
  physicalLineCountErrors,
} from '../scripts/check-agents-md.mjs';

describe('docs/DECISIONS.md link targets', () => {
  it('fails when the file or #anchor heading does not exist', () => {
    const index =
      '[gone](./missing.md#nope) [ok](./topic.md#decided) [bad](./topic.md#absent)';
    const files = new Map([['docs/topic.md', '## Decided\n\n### Present\n']]);
    const errors = decisionLinkErrors(index, files);
    expect(errors.some((error) => error.includes('missing.md'))).toBe(true);
    expect(errors.some((error) => error.includes('#absent'))).toBe(true);
    expect(errors.some((error) => error.includes('./topic.md#decided'))).toBe(false);
  });

  it('matches GFM-style heading ids used in the index', () => {
    expect(headingSlug('`$effect` banned; escape hatch is a file suffix')).toBe(
      'effect-banned-escape-hatch-is-a-file-suffix',
    );
    expect(headingIds('## Decided as v2 (with the v1 guard)\n').has('decided-as-v2-with-the-v1-guard')).toBe(
      true,
    );
  });
});

describe('AGENTS.md line cap', () => {
  it('fails when physical line count exceeds ROOT_AGENTS_MAX', () => {
    const text = Array.from({ length: ROOT_AGENTS_MAX + 1 }, () => 'x').join('\n');
    const errors = physicalLineCountErrors('AGENTS.md', text, ROOT_AGENTS_MAX);
    expect(errors).toEqual([
      `AGENTS.md has ${ROOT_AGENTS_MAX + 1} physical lines (max ${ROOT_AGENTS_MAX}; blanks count)`,
    ]);
  });

  it('passes at the cap (blanks count)', () => {
    const text = Array.from({ length: ROOT_AGENTS_MAX }, () => '').join('\n');
    expect(physicalLineCountErrors('AGENTS.md', text, ROOT_AGENTS_MAX)).toEqual([]);
  });
});

describe('front-door markdown links', () => {
  it('fails when the target file is missing', () => {
    const errors = localMarkdownLinkErrors(
      'AGENTS.md',
      '[gone](./nope.md) [ok](./CONTRIBUTING.md)',
      new Map([['CONTRIBUTING.md', '# Contributing\n']]),
    );
    expect(errors.some((error) => error.includes('./nope.md'))).toBe(true);
    expect(errors.some((error) => error.includes('./CONTRIBUTING.md'))).toBe(false);
  });

  it('fails when the #anchor heading does not exist', () => {
    const errors = localMarkdownLinkErrors(
      'CONTRIBUTING.md',
      '[bad](./docs/lint.md#absent) [ok](./docs/lint.md#decided)',
      new Map([['docs/lint.md', '## Decided\n\n### Present\n']]),
    );
    expect(errors.some((error) => error.includes('#absent'))).toBe(true);
    expect(errors.some((error) => error.includes('#decided'))).toBe(false);
  });
});
