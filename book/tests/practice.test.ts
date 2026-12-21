/**
 * Practice features: learning-path and mock-interview links resolve, and the
 * flashcard / glossary extractors find what the chapters contain.
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PATHS } from '../src/data/paths';
import { ROUNDS } from '../src/data/mock';
import { extractTerms, extractInterview, extractScenarios, cardId, plain } from '../src/lib/practice';

const content = fileURLToPath(new URL('../src/content', import.meta.url));
const slug = (file: string) => file.replace(/^\d+-/, '').replace(/\.mdx$/, '');
const existing = new Set<string>();
const bodies: { id: string; text: string }[] = [];
for (const vol of readdirSync(content)) {
  for (const f of readdirSync(join(content, vol))) {
    if (!f.endsWith('.mdx')) continue;
    existing.add(`/${vol}/${slug(f)}/`);
    bodies.push({ id: `${vol}/${f}`, text: readFileSync(join(content, vol, f), 'utf8') });
  }
}

describe('learning paths', () => {
  it('have unique keys', () => {
    const keys = PATHS.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
  for (const p of PATHS) {
    it(`${p.key}: every chapter link resolves`, () => {
      const links = p.weeks.flatMap((w) => w.chapters);
      expect(links.filter((l) => !existing.has(l))).toEqual([]);
    });
    it(`${p.key}: every week has chapters and practice`, () => {
      for (const w of p.weeks) {
        expect(w.chapters.length).toBeGreaterThan(0);
        expect(w.practice.length).toBeGreaterThan(0);
      }
    });
  }
});

describe('mock interview rounds', () => {
  for (const r of ROUNDS) {
    it(`${r.key}: prompt links resolve`, () => {
      expect((r.prompts ?? []).map((p) => p.link).filter((l) => !existing.has(l))).toEqual([]);
    });
    it(`${r.key}: phases have positive time boxes`, () => {
      expect(r.phases.length).toBeGreaterThan(0);
      expect(r.phases.every((p) => p.minutes > 0)).toBe(true);
    });
  }
});

describe('extractors', () => {
  it('read key terms, including escaped quotes', () => {
    const t = extractTerms(`<KeyTerms terms={[\n  ["Idempotency", "Doing it twice has the same \\"effect\\" as once."],\n  ['TTL', 'Time to live, e.g. \`EX 60\`.'],\n]} />`);
    expect(t).toEqual([
      { term: 'Idempotency', definition: 'Doing it twice has the same "effect" as once.' },
      { term: 'TTL', definition: 'Time to live, e.g. `EX 60`.' },
    ]);
  });

  it('read interview answers without the follow-up slot', () => {
    const q = extractInterview(`<InterviewAnswer question="What is a closure?">\nA function plus the **variables** it captured.\n\n<Fragment slot="deeper">\n- Follow-up\n</Fragment>\n</InterviewAnswer>`);
    expect(q).toEqual([{ question: 'What is a closure?', answer: 'A function plus the variables it captured.' }]);
  });

  it('read scenarios', () => {
    const s = extractScenarios(`<Scenario level="core" question="The API is slow — what now?">\nCheck the p99 first.\n</Scenario>`);
    expect(s).toEqual([{ question: 'The API is slow — what now?', answer: 'Check the p99 first.' }]);
  });

  it('plain() strips links and tags', () => {
    expect(plain('See [the chapter](/js/closures/) and <b>this</b>.')).toBe('See the chapter and this .');
  });

  it('card ids are stable and distinct', () => {
    expect(cardId('t', 'js/01', 'A')).toBe(cardId('t', 'js/01', 'A'));
    expect(cardId('t', 'js/01', 'A')).not.toBe(cardId('q', 'js/01', 'A'));
  });

  it('find a large deck across the book', () => {
    let terms = 0, qs = 0;
    for (const b of bodies) { terms += extractTerms(b.text).length; qs += extractInterview(b.text).length; }
    expect(terms).toBeGreaterThan(1500);
    expect(qs).toBeGreaterThan(300);
  });

  it('every KeyTerms block parses completely', () => {
    const bad: string[] = [];
    for (const b of bodies) {
      for (const m of b.text.matchAll(/<KeyTerms\s+terms=\{\[([\s\S]*?)\]\}\s*\/>/g)) {
        const rows = (m[1].match(/^\s*\[/gm) ?? []).length;
        if (extractTerms(m[0]).length !== rows) bad.push(b.id);
      }
    }
    expect(bad).toEqual([]);
  });
});
