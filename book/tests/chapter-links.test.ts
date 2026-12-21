/**
 * Checks across every volume:
 *  - in-book Markdown links like [text](/de/athena/) point at a chapter that exists
 *  - every chapter's `part` is one of the parts declared for its volume
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subjectByKey, type SubjectKey } from '../src/lib/subjects';

const content = fileURLToPath(new URL('../src/content', import.meta.url));
const slug = (file: string) => file.replace(/^\d+-/, '').replace(/\.mdx$/, '');

const chapters: { vol: string; file: string; text: string }[] = [];
const existing = new Set<string>();
for (const vol of readdirSync(content)) {
  existing.add(`/${vol}/`);
  for (const f of readdirSync(join(content, vol))) {
    if (!f.endsWith('.mdx')) continue;
    existing.add(`/${vol}/${slug(f)}/`);
    chapters.push({ vol, file: f, text: readFileSync(join(content, vol, f), 'utf8') });
  }
}
// Static tool pages (practice, mock timer, paths, glossary…) are valid link targets too.
const pages = fileURLToPath(new URL('../src/pages', import.meta.url));
const addPages = (dir: string, prefix: string) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('[')) continue;
    if (entry.isDirectory()) addPages(join(dir, entry.name), `${prefix}${entry.name}/`);
    else if (entry.name.endsWith('.astro')) {
      existing.add(entry.name === 'index.astro' ? prefix : `${prefix}${entry.name.replace(/\.astro$/, '')}/`);
    }
  }
};
addPages(pages, '/');

describe('chapters', () => {
  for (const { vol, file, text } of chapters) {
    it(`${vol}/${file}: in-book links resolve`, () => {
      const links = [...text.matchAll(/\]\((\/[a-z0-9/-]*)(#[^)]*)?\)/g)].map((m) => m[1]);
      expect(links.filter((l) => !existing.has(l))).toEqual([]);
    });

    it(`${vol}/${file}: part is declared on the volume`, () => {
      const part = /^part:\s*(.+)$/m.exec(text)?.[1].trim().replace(/^["']|["']$/g, '');
      expect(subjectByKey[vol as SubjectKey].parts).toContain(part);
    });
  }
});
