import { describe, expect, it } from 'vitest';
import {
  decisionLinkErrors,
  headingIds,
  headingSlug,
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
