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

  it('keeps two hyphens when a heading has spaces around stripped punctuation', () => {
    expect(headingSlug('Pre-commit: husky + lint-staged')).toBe(
      'pre-commit-husky--lint-staged',
    );
    const ids = headingIds('### Pre-commit: husky + lint-staged\n');
    expect(ids.has('pre-commit-husky--lint-staged')).toBe(true);
    expect(ids.has('pre-commit-husky-lint-staged')).toBe(false);
  });
});

describe('AGENTS.md line cap', () => {
  it('is the 30-line root limit', () => {
    expect(ROOT_AGENTS_MAX).toBe(30);
  });

  it('fails when physical line count exceeds ROOT_AGENTS_MAX', () => {
    const text = Array.from({ length: ROOT_AGENTS_MAX + 1 }, () => 'x').join('\n');
    const errors = physicalLineCountErrors('AGENTS.md', text, ROOT_AGENTS_MAX);
    expect(errors).toEqual([
      `AGENTS.md has ${ROOT_AGENTS_MAX + 1} physical lines (max ${ROOT_AGENTS_MAX}; blanks count)`,
    ]);
  });

  it('passes at the cap (blanks count)', () => {
    const text = '\n'.repeat(ROOT_AGENTS_MAX);
    expect(physicalLineCountErrors('AGENTS.md', text, ROOT_AGENTS_MAX)).toEqual([]);
  });

  it('fails one blank over the cap', () => {
    const text = '\n'.repeat(ROOT_AGENTS_MAX + 1);
    expect(physicalLineCountErrors('AGENTS.md', text, ROOT_AGENTS_MAX)).toEqual([
      `AGENTS.md has ${ROOT_AGENTS_MAX + 1} physical lines (max ${ROOT_AGENTS_MAX}; blanks count)`,
    ]);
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

  it('ignores link examples in inline code and fenced blocks', () => {
    const text = [
      '`[gone](./nope.md)`',
      '',
      '```',
      '[gone](./also-nope.md)',
      '```',
      '',
      '[ok](./CONTRIBUTING.md)',
    ].join('\n');
    const errors = localMarkdownLinkErrors(
      'AGENTS.md',
      text,
      new Map([['CONTRIBUTING.md', '# Contributing\n']]),
    );
    expect(errors).toEqual([]);
  });

  it('fails when a reference-link destination is missing', () => {
    const text = '[gone][missing]\n\n[missing]: ./nope.md\n';
    const errors = localMarkdownLinkErrors('AGENTS.md', text, new Map());
    expect(errors.some((error) => error.includes('./nope.md'))).toBe(true);
  });

  it('resolves URL-encoded filenames', () => {
    const errors = localMarkdownLinkErrors(
      'AGENTS.md',
      '[ok](./my%20file.md)',
      new Map([['my file.md', '# Hi\n']]),
    );
    expect(errors).toEqual([]);
  });

  it('reports invalid URL escapes instead of throwing', () => {
    expect(() =>
      localMarkdownLinkErrors(
        'AGENTS.md',
        '[bad](./x.md#%zz)',
        new Map([['x.md', '# Hi\n']]),
      ),
    ).not.toThrow();
    const errors = localMarkdownLinkErrors(
      'AGENTS.md',
      '[bad](./x.md#%zz)',
      new Map([['x.md', '# Hi\n']]),
    );
    expect(errors.some((error) => error.includes('invalid URL escape'))).toBe(true);
  });
});
