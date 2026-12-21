/**
 * When each chapter last changed, from git history (one `git log` call per build).
 * A chapter's `reviewed` frontmatter date, when set, takes precedence.
 * Uncommitted files, or builds without git history, simply get no date.
 */
// @ts-ignore — Node built-in, available at build time; the project doesn't install @types/node
import { execSync } from 'node:child_process';

let cache: Map<string, string> | undefined;

function load(): Map<string, string> {
  const map = new Map<string, string>();
  try {
    const opts = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] } as const;
    // a shallow clone would stamp every chapter with the newest commit's date: show none instead
    if (execSync('git rev-parse --is-shallow-repository', opts).trim() === 'true') return map;
    const out = execSync('git log --format=@%cs --name-only -- src/content', {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024,
    });
    let date = '';
    for (const line of out.split('\n')) {
      if (line.startsWith('@')) { date = line.slice(1); continue; }
      const m = line.match(/src\/content\/(.+)\.mdx$/);
      if (m && date && !map.has(m[1])) map.set(m[1], date);   // newest commit first
    }
  } catch { /* no git available: leave empty */ }
  return map;
}

/** ISO date (YYYY-MM-DD) for a chapter id like "dlv/01-testing-strategy", if known. */
export function lastChanged(chapterId: string): string | undefined {
  cache ??= load();
  return cache.get(chapterId);
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
