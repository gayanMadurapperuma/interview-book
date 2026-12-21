/**
 * Pulls study material out of chapter MDX: key terms (for the glossary, cheat sheets and
 * flashcards), interview questions with their model answers, and scenario prompts.
 * Pure functions over the raw MDX body, so they run at build time and in tests alike.
 */

export interface Term { term: string; definition: string }
export interface QA { question: string; answer: string }

const unescape = (s: string) => s.replace(/\\(["'`\\])/g, '$1');

/** Turn a small piece of MDX/markdown into readable plain text (keeps `code` markers). */
export function plain(md: string): string {
  const codes: string[] = [];
  return md
    .replace(/```[\s\S]*?```/g, (m) => { codes.push(m.replace(/^```\w*\n?|```$/g, '').trim()); return `\u0000${codes.length - 1}\u0000`; })
    .replace(/`[^`\n]+`/g, (m) => { codes.push(m); return `\u0000${codes.length - 1}\u0000`; })
    .replace(/<Fragment[\s\S]*?<\/Fragment>/g, ' ')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|\s)\*([^*\s][^*]*)\*/g, '$1$2')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => codes[Number(i)])
    .trim();
}

const KEYTERMS = /<KeyTerms\s+terms=\{\[([\s\S]*?)\]\}\s*\/>/g;
const PAIR = /\[\s*(["'`])((?:\\.|(?!\1)[\s\S])*?)\1\s*,\s*(["'`])((?:\\.|(?!\3)[\s\S])*?)\3\s*\]/g;

export function extractTerms(body: string): Term[] {
  const out: Term[] = [];
  for (const block of body.matchAll(KEYTERMS)) {
    for (const p of block[1].matchAll(PAIR)) out.push({ term: unescape(p[2]).trim(), definition: unescape(p[4]).trim() });
  }
  return out;
}

const INTERVIEW = /<InterviewAnswer\s+question=(["'])([\s\S]*?)\1\s*>([\s\S]*?)<\/InterviewAnswer>/g;

export function extractInterview(body: string): QA[] {
  const out: QA[] = [];
  for (const m of body.matchAll(INTERVIEW)) {
    const answer = plain(m[3].split(/<Fragment\s+slot="deeper">/)[0]);
    if (answer) out.push({ question: m[2].trim(), answer });
  }
  return out;
}

/** Index just past the `>` that closes a JSX opening tag, skipping quoted strings and {…} expressions. */
function tagEnd(s: string, from: number): number {
  let quote = '';
  let depth = 0;
  for (let i = from; i < s.length; i++) {
    const ch = s[i];
    if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'" || ch === '`') quote = ch;
    else if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (ch === '>' && depth === 0) return i + 1;
  }
  return -1;
}

export function extractScenarios(body: string): QA[] {
  const out: QA[] = [];
  let at = 0;
  for (;;) {
    const start = body.indexOf('<Scenario', at);
    if (start < 0) break;
    const open = tagEnd(body, start + 9);
    const close = open < 0 ? -1 : body.indexOf('</Scenario>', open);
    if (close < 0) break;
    at = close + 11;
    const q = body.slice(start, open).match(/question=(["'])((?:\\.|(?!\1)[\s\S])*?)\1/);
    if (!q) continue;
    const answer = plain(body.slice(open, close).split(/<Fragment\s+slot="followups">/)[0]);
    if (answer) out.push({ question: unescape(q[2]).trim(), answer });
  }
  return out;
}

/** A stable, short id for a card, so spaced-repetition progress survives rebuilds. */
export function cardId(kind: string, chapterId: string, front: string): string {
  let h = 2166136261;
  const s = `${kind}|${chapterId}|${front}`;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

/** Sort and de-duplication key: lower case, without code marks, quotes or leading punctuation. */
export function termKey(term: string): string {
  return term.toLowerCase().replace(/[`'"]/g, '').replace(/^[^a-z0-9]+/, '').replace(/\s+/g, ' ').trim();
}

/** Group key for the glossary index: first letter, or '#' for anything else. */
export function initial(term: string): string {
  const c = termKey(term).charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}
