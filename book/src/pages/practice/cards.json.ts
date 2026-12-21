/**
 * Every flashcard in the book: key terms, interview questions and scenario prompts,
 * each linked to its chapter. Fetched by the practice page on demand.
 */
import type { APIRoute } from 'astro';
import { SUBJECTS, withBase } from '../../lib/subjects';
import { allChapters, subjectOf, slugOf } from '../../lib/chapters';
import { extractTerms, extractInterview, extractScenarios, cardId } from '../../lib/practice';

export const GET: APIRoute = async () => {
  const cards: { id: string; k: 't' | 'q' | 's'; v: string; f: string; b: string; c: string; u: string }[] = [];
  for (const ch of await allChapters()) {
    const body = ch.body ?? '';
    const v = subjectOf(ch);
    const u = withBase(`/${v}/${slugOf(ch)}/`);
    const c = ch.data.title;
    for (const t of extractTerms(body)) cards.push({ id: cardId('t', ch.id, t.term), k: 't', v, f: t.term, b: t.definition, c, u });
    for (const q of extractInterview(body)) cards.push({ id: cardId('q', ch.id, q.question), k: 'q', v, f: q.question, b: q.answer, c, u });
    for (const s of extractScenarios(body)) cards.push({ id: cardId('s', ch.id, s.question), k: 's', v, f: s.question, b: s.answer, c, u });
  }
  const volumes = SUBJECTS.map((s) => ({ k: s.key, n: s.name, r: s.volume }));
  return new Response(JSON.stringify({ volumes, cards }), { headers: { 'content-type': 'application/json' } });
};
