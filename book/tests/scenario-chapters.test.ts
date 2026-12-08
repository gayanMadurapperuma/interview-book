/**
 * Checks on the Scenarios volume:
 *  - every `see` cross-link points at a chapter that exists
 *  - no question is repeated anywhere in the volume
 *  - every chapter's `part` is one of the parts declared for the volume
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subjectByKey } from '../src/lib/subjects';

const content = fileURLToPath(new URL('../src/content', import.meta.url));
const slug = (file: string) => file.replace(/^\d+-/, '').replace(/\.mdx$/, '');

const existing = new Set<string>();
for (const vol of readdirSync(content)) {
  for (const f of readdirSync(join(content, vol))) if (f.endsWith('.mdx')) existing.add(`/${vol}/${slug(f)}/`);
}

const files = readdirSync(join(content, 'scn')).filter((f: string) => f.endsWith('.mdx'));
const chapters = files.map((f: string) => ({ file: f, text: readFileSync(join(content, 'scn', f), 'utf8') }));

describe('Scenarios volume', () => {
  it('has chapters', () => expect(chapters.length).toBeGreaterThan(0));

  for (const { file, text } of chapters) {
    it(`${file}: cross-links resolve`, () => {
      const links = [...text.matchAll(/\['(\/[a-z0-9-]+\/[a-z0-9-]+\/)'\s*,/g)].map((m) => m[1]);
      const broken = links.filter((l) => !existing.has(l));
      expect(broken).toEqual([]);
    });

    it(`${file}: part is declared on the volume`, () => {
      const part = /^part:\s*(.+)$/m.exec(text)?.[1].trim().replace(/^["']|["']$/g, '');
      expect(subjectByKey.scn.parts).toContain(part);
    });
  }

  it('no question appears twice', () => {
    const seen = new Map<string, string>();
    const dupes: string[] = [];
    for (const { file, text } of chapters) {
      for (const m of text.matchAll(/<Scenario[\s\S]*?question="([^"]+)"/g)) {
        const q = m[1].toLowerCase().replace(/\W+/g, ' ').trim();
        if (seen.has(q)) dupes.push(`${file} repeats ${seen.get(q)}: ${m[1].slice(0, 60)}`);
        else seen.set(q, file);
      }
    }
    expect(dupes).toEqual([]);
  });
});
