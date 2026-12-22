/** The roadmap covers the whole source outline with links that work, and progress survives bad data. */
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STAGES, TOPICS, OUTLINE_SECTIONS, NEW_CHAPTERS } from '../src/data/roadmap';
import {
  DAY, REVIEW_DAYS, chapterKey, dueReviews, emptyRoadmap, makeBackup, mergeBackup, nextTopic,
  parseRead, parseRoadmap, readKeys, review, setStatus, toggleTick, topicOf,
} from '../src/lib/progress';

const content = fileURLToPath(new URL('../src/content', import.meta.url));
const exists = (link: string) => {
  const [vol, slug] = link.split('/').filter(Boolean);
  return existsSync(`${content}/${vol}`) && readdirSync(`${content}/${vol}`).some((f) => f.replace(/^\d+-/, '') === `${slug}.mdx`);
};

describe('roadmap content', () => {
  it('covers every section of the source outline with a chapter', () => {
    const covered = new Set(TOPICS.filter((t) => t.chapters.length).flatMap((t) => t.sections));
    const missing = Array.from({ length: OUTLINE_SECTIONS }, (_, i) => i + 1).filter((n) => !covered.has(n));
    expect(missing).toEqual([]);
  });
  it('has unique ids', () => {
    const ids = [...STAGES.map((s) => s.id), ...TOPICS.map((t) => t.id)];
    expect(TOPICS.length).toBe(new Set(TOPICS.map((t) => t.id)).size);
    expect(STAGES.length).toBe(new Set(STAGES.map((s) => s.id)).size);
    expect(ids.every((id) => /^[a-z0-9-]+$/.test(id))).toBe(true);
  });
  for (const t of TOPICS) {
    it(`${t.id}: chapters exist and are listed once`, () => {
      expect(t.chapters.filter((l) => !exists(l))).toEqual([]);
      expect(new Set(t.chapters).size).toBe(t.chapters.length);
    });
  }
  it('every new chapter exists and is on the roadmap', () => {
    const linked = new Set(TOPICS.flatMap((t) => t.chapters));
    expect(NEW_CHAPTERS.filter((l) => !exists(l) || !linked.has(l))).toEqual([]);
  });
});

describe('progress', () => {
  const now = 1_800_000_000_000;

  it('treats damaged or foreign data as empty', () => {
    for (const raw of [null, '', '{', '[]', '"x"', '{"topics":[1]}', '{"topics":{"a":null}}']) {
      expect(parseRoadmap(raw)).toEqual(emptyRoadmap());
    }
    expect(parseRead('{"js/01-a":5,"b":"x","c":-1}')).toEqual({ 'js/01-a': 5 });
  });

  it('keeps valid topics next to damaged ones', () => {
    const r = parseRoadmap('{"topics":{"a":{"s":"learned","t":["build",3],"at":1,"r":99,"due":7},"b":{"s":"wat"}}}');
    expect(r.topics.a).toEqual({ s: 'learned', t: ['build'], at: 1, r: REVIEW_DAYS.length, due: 7 });
    expect(r.topics.b.s).toBe('new');
  });

  it('matches a read chapter after renumbering', () => {
    expect(chapterKey('db/04-acid')).toBe(chapterKey('/db/acid/'));
    expect(readKeys({ 'db/04-acid': 1 }).has('db/acid')).toBe(true);
  });

  it('starts learning on the first tick and never changes learned by ticking', () => {
    let r = toggleTick(emptyRoadmap(), 'a', 'theory', now);
    expect(topicOf(r, 'a').s).toBe('learning');
    r = toggleTick(setStatus(r, 'a', 'learned', now), 'a', 'theory', now);
    expect(topicOf(r, 'a')).toMatchObject({ s: 'learned', t: [] });
  });

  it('spaces reviews further apart, then settles', () => {
    let r = setStatus(emptyRoadmap(), 'a', 'learned', now);
    expect(dueReviews(r, ['a'], now)).toEqual([]);
    for (const days of REVIEW_DAYS) {
      const p = topicOf(r, 'a');
      expect(p.due - p.at).toBe(days * DAY);
      expect(dueReviews(r, ['a'], p.due)).toEqual(['a']);
      r = review(r, 'a', true, p.due);
    }
    expect(dueReviews(r, ['a'], now * 2)).toEqual([]);
    expect(topicOf(review(r, 'a', false, now), 'a')).toMatchObject({ s: 'learning', due: 0 });
  });

  it('continues with the topic in progress, then the first not learned', () => {
    let r = setStatus(emptyRoadmap(), 'a', 'learned', now);
    expect(nextTopic(r, ['a', 'b', 'c'])).toBe('b');
    r = setStatus(r, 'c', 'learning', now);
    expect(nextTopic(r, ['a', 'b', 'c'])).toBe('c');
    expect(nextTopic(r, ['a'])).toBeUndefined();
  });

  it('merges a backup without losing newer progress', () => {
    const old = JSON.stringify(setStatus(setStatus(emptyRoadmap(), 'a', 'learned', now), 'b', 'learning', now));
    const file = JSON.stringify(makeBackup({ roadmap: old, read: '{"js/01-a":5}', cards: '{"x":{"n":1,"i":1,"e":2,"d":9}}', notes: 'hi' }, now));
    const here = JSON.stringify(setStatus(emptyRoadmap(), 'a', 'learning', now + 1));
    const out = mergeBackup({ roadmap: here, read: '{"js/01-a":9,"js/02-b":1}' }, file)!;
    const r = parseRoadmap(out.roadmap);
    expect(topicOf(r, 'a').s).toBe('learning');     // newer change on this browser wins
    expect(topicOf(r, 'b').s).toBe('learning');     // only in the file
    expect(parseRead(out.read)).toEqual({ 'js/01-a': 9, 'js/02-b': 1 });
    expect(JSON.parse(out.cards!)).toHaveProperty('x');
    expect(out.notes).toBe('hi');
  });

  it('refuses files that are not a backup, and unsafe keys', () => {
    for (const text of ['', 'hello', '{}', '{"app":"other","v":1}']) expect(mergeBackup({}, text)).toBeUndefined();
    const out = mergeBackup({}, '{"app":"interview-book","v":1,"read":{"__proto__":5,"a":1},"roadmap":{"topics":{"__proto__":{"s":"learned"}}}}')!;
    expect(parseRead(out.read)).toEqual({ a: 1 });
    expect(Object.keys(parseRoadmap(out.roadmap).topics)).toEqual([]);
  });
});
