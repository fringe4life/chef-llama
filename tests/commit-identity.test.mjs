import { accessSync, constants, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import {
  BOT_EMAIL,
  BOT_NAME,
  REQUIRED_TRAILER,
  checkCommitMessage,
  hasProtonMailDomain,
  prepareCommitMessage,
} from '../scripts/commit-identity.mjs';

const ROOT = join(import.meta.dirname, '..');
const SCRIPT = join(ROOT, 'scripts/commit-identity.mjs');

function bunExecutable() {
  if (process.execPath.endsWith('/bun') || process.execPath.endsWith('\\bun')) return process.execPath;
  const home = process.env.HOME ?? process.env.USERPROFILE ?? '';
  for (const candidate of [join(home, '.bun/bin/bun'), '/usr/local/bin/bun', '/usr/bin/bun']) {
    try {
      accessSync(candidate, constants.X_OK);
      return candidate;
    } catch {
      continue;
    }
  }
  throw new Error('bun executable not found at a fixed path');
}

const BUN = bunExecutable();
const BOT = {
  authorName: BOT_NAME,
  authorEmail: BOT_EMAIL,
  committerName: BOT_NAME,
  committerEmail: BOT_EMAIL,
};

function trailerCount(message) {
  return message
    .split('\n')
    .filter((line) => line.trim() === REQUIRED_TRAILER).length;
}

describe('prepareCommitMessage', () => {
  it('appends the single trailer when it is missing', () => {
    const next = prepareCommitMessage('Add hooks\n');
    expect(trailerCount(next)).toBe(1);
    expect(next).toContain(REQUIRED_TRAILER);
  });

  it('does not duplicate the trailer on amend or a second pass', () => {
    const once = prepareCommitMessage(`Add hooks\n\n${REQUIRED_TRAILER}\n`, 'commit');
    const twice = prepareCommitMessage(once, 'commit');
    expect(trailerCount(once)).toBe(1);
    expect(trailerCount(twice)).toBe(1);
  });

  it('strips extra Cursor co-author trailers', () => {
    const dirty = [
      'Add hooks',
      '',
      'Co-authored-by: Cursor <cursoragent@cursor.com>',
      REQUIRED_TRAILER,
      'Co-authored-by: Coinnich <other@example.com>',
      '',
    ].join('\n');
    const next = prepareCommitMessage(dirty, 'message');
    expect(trailerCount(next)).toBe(1);
    expect(next).not.toContain('cursoragent@cursor.com');
    expect(next).not.toContain('other@example.com');
  });

  it('still writes one trailer for merge and squash sources', () => {
    for (const source of ['merge', 'squash']) {
      const next = prepareCommitMessage(`Merge branch\n`, source);
      expect(trailerCount(next)).toBe(1);
    }
  });

  it('leaves an empty template alone so Git can abort', () => {
    const template = '\n# Please enter the commit message\n';
    expect(prepareCommitMessage(template, 'template')).toBe(template);
  });
});

describe('hasProtonMailDomain', () => {
  it('matches the assignment domain list and the CI protonmail token', () => {
    expect(hasProtonMailDomain('dev@proton.me')).toBe(true);
    expect(hasProtonMailDomain('dev@protonmail.com')).toBe(true);
    expect(hasProtonMailDomain('dev@protonmail.ch')).toBe(true);
    expect(hasProtonMailDomain('dev@pm.me')).toBe(true);
    expect(hasProtonMailDomain('PROTONMAIL')).toBe(true);
    expect(hasProtonMailDomain(BOT_EMAIL)).toBe(false);
    expect(hasProtonMailDomain('chefllamanz@gmail.com')).toBe(false);
  });
});

describe('checkCommitMessage', () => {
  const valid = `Add hooks\n\n${REQUIRED_TRAILER}\n`;

  it('passes a valid bot commit', () => {
    expect(checkCommitMessage(valid, BOT)).toEqual([]);
  });

  it('rejects Proton Mail domains on author, committer, or message', () => {
    expect(
      checkCommitMessage(valid, { ...BOT, authorEmail: 'dev@proton.me' }).length,
    ).toBeGreaterThan(0);
    expect(
      checkCommitMessage(valid, { ...BOT, committerEmail: 'dev@pm.me' }).length,
    ).toBeGreaterThan(0);
    expect(
      checkCommitMessage(`${valid}note @protonmail.ch\n`, BOT).some((error) =>
        error.includes('Proton Mail'),
      ),
    ).toBe(true);
  });

  it('rejects a missing or extra trailer', () => {
    expect(checkCommitMessage('Add hooks\n', BOT).length).toBeGreaterThan(0);
    expect(
      checkCommitMessage(
        `${valid}Co-authored-by: Cursor <cursoragent@cursor.com>\n`,
        BOT,
      ).length,
    ).toBeGreaterThan(0);
  });
});

describe('hook CLI', () => {
  function initHookRepo() {
    const dir = mkdtempSync(join(tmpdir(), 'commit-identity-'));
    const init = spawnSync('/usr/bin/git', ['init'], { cwd: dir, encoding: 'utf8' });
    expect(init.status).toBe(0);
    const gitDir = spawnSync('/usr/bin/git', ['rev-parse', '--absolute-git-dir'], {
      cwd: dir,
      encoding: 'utf8',
    });
    expect(gitDir.status).toBe(0);
    const file = join(gitDir.stdout.trim(), 'COMMIT_EDITMSG');
    return { cwd: dir, file };
  }

  it('prepare then commit-msg accepts a valid message and rejects Proton domains', () => {
    const { cwd, file } = initHookRepo();
    writeFileSync(file, 'Add hooks\n');
    const prepared = spawnSync(BUN, [SCRIPT, 'prepare-commit-msg', file, 'message'], {
      cwd,
      encoding: 'utf8',
    });
    expect(prepared.status).toBe(0);
    expect(trailerCount(readFileSync(file, 'utf8'))).toBe(1);

    const env = {
      ...process.env,
      GIT_AUTHOR_NAME: BOT_NAME,
      GIT_AUTHOR_EMAIL: BOT_EMAIL,
      GIT_COMMITTER_NAME: BOT_NAME,
      GIT_COMMITTER_EMAIL: BOT_EMAIL,
    };
    const ok = spawnSync(BUN, [SCRIPT, 'commit-msg', file], { cwd, encoding: 'utf8', env });
    expect(ok.status).toBe(0);

    writeFileSync(file, `Add hooks\n\n${REQUIRED_TRAILER}\n`);
    const bad = spawnSync(BUN, [SCRIPT, 'commit-msg', file], {
      cwd,
      encoding: 'utf8',
      env: { ...env, GIT_AUTHOR_EMAIL: 'dev@proton.me' },
    });
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('Proton Mail domain');
    expect(bad.stderr).not.toContain('dev@proton.me');
  });

  it('rejects a commit message path that is not a git hook file', () => {
    const { cwd } = initHookRepo();
    const outside = join(cwd, 'secret.txt');
    writeFileSync(outside, 'Add hooks\n');
    const result = spawnSync(BUN, [SCRIPT, 'commit-msg', outside], {
      cwd,
      encoding: 'utf8',
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('file name is not allowed');
  });
});
