/**
 * Reading and roadmap progress, kept in the browser's localStorage.
 * Everything except the small storage helpers at the end is a pure function, so
 * tests run without a browser and damaged data never breaks a page.
 */

export const KEYS = { roadmap: 'book:roadmap', read: 'book:read', cards: 'book:cards', notes: 'book:mock:notes' } as const;
export const DAY = 86_400_000;
/** Days until each review of a learned topic; after the last one it is settled. */
export const REVIEW_DAYS = [7, 28, 84];

export type Status = 'new' | 'learning' | 'learned';
export interface TopicProgress {
  s: Status;
  /** Ticked steps of the learning cycle. */
  t: string[];
  /** Last change, used to merge backups. */
  at: number;
  /** Reviews passed, and when the next one is due (0 = settled). */
  r: number;
  due: number;
}
export interface Roadmap { v: 1; topics: Record<string, TopicProgress>; caps: Record<string, number>; savedAt: number }

export const emptyRoadmap = (): Roadmap => ({ v: 1, topics: {}, caps: {}, savedAt: 0 });

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);
/** Object keys that would touch the prototype are never accepted from a file. */
const safeKey = (k: string) => k !== '__proto__' && k !== 'constructor' && k !== 'prototype';

function json(raw: string | null | undefined): unknown {
  try { return JSON.parse(raw ?? ''); } catch { return undefined; }
}
function numberMap(x: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (isObj(x)) for (const [k, v] of Object.entries(x)) if (safeKey(k) && num(v)) out[k] = num(v);
  return out;
}

export function cleanRoadmap(x: unknown): Roadmap {
  const out = emptyRoadmap();
  if (!isObj(x)) return out;
  if (isObj(x.topics)) {
    for (const [id, p] of Object.entries(x.topics)) {
      if (!safeKey(id) || !isObj(p)) continue;
      const s: Status = p.s === 'learned' || p.s === 'learning' ? p.s : 'new';
      const t = Array.isArray(p.t) ? [...new Set(p.t.filter((k): k is string => typeof k === 'string'))] : [];
      out.topics[id] = { s, t, at: num(p.at), r: Math.min(REVIEW_DAYS.length, Math.floor(num(p.r))), due: s === 'learned' ? num(p.due) : 0 };
    }
  }
  out.caps = numberMap(x.caps);
  out.savedAt = num(x.savedAt);
  return out;
}
export const parseRoadmap = (raw: string | null | undefined) => cleanRoadmap(json(raw));
export const parseRead = (raw: string | null | undefined) => numberMap(json(raw));

/** 'db/04-acid' and '/db/acid/' both become 'db/acid', so renumbering never loses progress. */
export const chapterKey = (id: string) => id.replace(/^\/|\/$/g, '').replace(/\/\d+-/, '/');
export const readKeys = (read: Record<string, number>) => new Set(Object.keys(read).map(chapterKey));

export const topicOf = (r: Roadmap, id: string): TopicProgress => r.topics[id] ?? { s: 'new', t: [], at: 0, r: 0, due: 0 };

export function setStatus(r: Roadmap, id: string, s: Status, now: number): Roadmap {
  const p = topicOf(r, id);
  const next = { ...p, s, at: now, r: 0, due: s === 'learned' ? now + REVIEW_DAYS[0] * DAY : 0 };
  return { ...r, topics: { ...r.topics, [id]: next } };
}
export function toggleTick(r: Roadmap, id: string, key: string, now: number): Roadmap {
  const p = topicOf(r, id);
  const t = p.t.includes(key) ? p.t.filter((k) => k !== key) : [...p.t, key];
  return { ...r, topics: { ...r.topics, [id]: { ...p, t, at: now, s: p.s === 'new' && t.length ? 'learning' : p.s } } };
}
/** A passed review moves the next one further away; a failed one puts the topic back to learning. */
export function review(r: Roadmap, id: string, solid: boolean, now: number): Roadmap {
  if (!solid) return setStatus(r, id, 'learning', now);
  const p = topicOf(r, id);
  const done = Math.min(REVIEW_DAYS.length, p.r + 1);
  const due = done < REVIEW_DAYS.length ? now + REVIEW_DAYS[done] * DAY : 0;
  return { ...r, topics: { ...r.topics, [id]: { ...p, at: now, r: done, due } } };
}
export function setCapstone(r: Roadmap, stage: string, on: boolean, now: number): Roadmap {
  const caps = { ...r.caps };
  if (on) caps[stage] = now; else delete caps[stage];
  return { ...r, caps };
}
export const dueReviews = (r: Roadmap, ids: string[], now: number) =>
  ids.filter((id) => { const p = topicOf(r, id); return p.s === 'learned' && p.due > 0 && p.due <= now; });
export const learnedCount = (r: Roadmap, ids: string[]) => ids.filter((id) => topicOf(r, id).s === 'learned').length;

/** The topic to continue with: one in progress first, then the first not learned, in roadmap order. */
export function nextTopic(r: Roadmap, ids: string[]): string | undefined {
  return ids.find((id) => topicOf(r, id).s === 'learning') ?? ids.find((id) => topicOf(r, id).s !== 'learned');
}

// ---- backup ----
type Raw = Partial<Record<keyof typeof KEYS, string | null>>;
export interface Backup { app: 'interview-book'; v: 1; at: number; roadmap: unknown; read: unknown; cards: unknown; notes: string }

export function makeBackup(raw: Raw, now: number): Backup {
  return {
    app: 'interview-book', v: 1, at: now,
    roadmap: parseRoadmap(raw.roadmap), read: parseRead(raw.read),
    cards: cleanCards(json(raw.cards)), notes: raw.notes ?? '',
  };
}

interface Card { n: number; i: number; e: number; d: number }
function cleanCards(x: unknown): Record<string, Card> {
  const out: Record<string, Card> = {};
  if (isObj(x)) for (const [k, c] of Object.entries(x)) {
    if (safeKey(k) && isObj(c) && [c.n, c.i, c.e, c.d].every((n) => typeof n === 'number' && Number.isFinite(n))) out[k] = c as unknown as Card;
  }
  return out;
}

/**
 * Merge a backup file into what this browser already has. Nothing is thrown away:
 * for each topic the most recent change wins, and chapters read in either place stay read.
 * Returns undefined when the file is not one of ours.
 */
export function mergeBackup(raw: Raw, text: string): Raw | undefined {
  const b = json(text);
  if (!isObj(b) || b.app !== 'interview-book' || b.v !== 1) return undefined;
  const mine = parseRoadmap(raw.roadmap);
  const theirs = cleanRoadmap(b.roadmap);
  const topics = { ...mine.topics };
  for (const [id, p] of Object.entries(theirs.topics)) if (!topics[id] || p.at > topics[id].at) topics[id] = p;
  const read = parseRead(raw.read);
  for (const [k, at] of Object.entries(numberMap(b.read))) read[k] = Math.max(read[k] ?? 0, at);
  const cards = cleanCards(json(raw.cards));
  for (const [k, c] of Object.entries(cleanCards(b.cards))) if (!cards[k] || c.d > cards[k].d) cards[k] = c;
  return {
    roadmap: JSON.stringify({ ...mine, topics, caps: { ...theirs.caps, ...mine.caps }, savedAt: Math.max(mine.savedAt, theirs.savedAt) }),
    read: JSON.stringify(read),
    cards: JSON.stringify(cards),
    notes: raw.notes || (typeof b.notes === 'string' ? b.notes : ''),
  };
}

// ---- browser storage ----
export const loadRaw = (): Raw => {
  const out: Raw = {};
  for (const [name, key] of Object.entries(KEYS)) { try { out[name as keyof Raw] = localStorage.getItem(key); } catch { /* storage blocked */ } }
  return out;
};
/** False when the browser refuses to store data (private mode, full or blocked storage). */
export function saveRaw(raw: Raw): boolean {
  try {
    for (const [name, value] of Object.entries(raw)) if (typeof value === 'string') localStorage.setItem(KEYS[name as keyof Raw], value);
    return true;
  } catch { return false; }
}
export const loadRoadmap = () => parseRoadmap(loadRaw().roadmap);
export function saveRoadmap(r: Roadmap): boolean {
  const ok = saveRaw({ roadmap: JSON.stringify(r) });
  if (ok) window.dispatchEvent(new CustomEvent('book:progress'));
  return ok;
}
