/**
 * The system design question bank:
 *  - every question's category is declared, and every category has questions
 *  - every question link and category deep-dive link points at a real chapter
 *  - no question is listed twice, and each names at least one company
 * Also, for every chapter: a stepped sequence diagram has exactly one note per message arrow,
 * because the stepper reveals arrows (not `Note over` lines) one at a time.
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, COMPANIES, QUESTIONS } from '../src/data/sd-questions';

const content = fileURLToPath(new URL('../src/content', import.meta.url));
const slug = (file: string) => file.replace(/^\d+-/, '').replace(/\.mdx$/, '');
const existing = new Set<string>();
const files: { name: string; text: string }[] = [];
for (const vol of readdirSync(content)) {
  for (const f of readdirSync(join(content, vol))) {
    if (!f.endsWith('.mdx')) continue;
    existing.add(`/${vol}/${slug(f)}/`);
    files.push({ name: `${vol}/${f}`, text: readFileSync(join(content, vol, f), 'utf8') });
  }
}

describe('question bank', () => {
  const catKeys = CATEGORIES.map((c) => c.key);

  it('every question has a declared category, a company and a real link', () => {
    for (const q of QUESTIONS) {
      expect(catKeys, q.q).toContain(q.category);
      expect(q.companies.length, q.q).toBeGreaterThan(0);
      for (const c of q.companies) expect(COMPANIES).toContain(c);
      expect(existing.has(q.link), `${q.q} → ${q.link}`).toBe(true);
    }
  });

  it('every category has questions and a real deep-dive chapter', () => {
    for (const c of CATEGORIES) {
      expect(QUESTIONS.some((q) => q.category === c.key), c.key).toBe(true);
      expect(existing.has(c.deepDive), c.deepDive).toBe(true);
    }
  });

  it('no question is listed twice', () => {
    const titles = QUESTIONS.map((q) => q.q.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe('sequence diagram notes', () => {
  for (const { name, text } of files) {
    const diagrams = [...text.matchAll(/<Diagram\s[\s\S]*?\/>/g)].map((m) => m[0]).filter((d) => /sequenceDiagram/.test(d) && /notes=\{/.test(d));
    if (!diagrams.length) continue;
    it(`${name}: one note per message arrow`, () => {
      for (const d of diagrams) {
        const chart = /chart=\{`([\s\S]*?)`\}/.exec(d)![1];
        const arrows = chart.split('\n').filter((l) => /^\s*[\w ]+\s*(-{1,2}>>|-{1,2}x|-{1,2}\)|-{1,2}>)[+-]?\s*[\w ]+:/.test(l)).length;
        const notesBlock = /notes=\{\[([\s\S]*?)\]\}\s*\n/.exec(d)![1];
        const notes = [...notesBlock.matchAll(/^\s*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'),?\s*$/gm)].length;
        expect(notes, d.slice(0, 120)).toBe(arrows);
      }
    });
  }
});
