/**
 * A small index of volumes and chapters for the command palette and the
 * Library menu's "Continue reading". Fetched on demand, never inlined.
 */
import type { APIRoute } from 'astro';
import { SUBJECTS, withBase } from '../lib/subjects';
import { allChapters, subjectOf, slugOf } from '../lib/chapters';

export const GET: APIRoute = async () => {
  const chapters = (await allChapters()).map((c) => ({
    id: c.id,
    t: c.data.title,
    v: subjectOf(c),
    u: withBase(`/${subjectOf(c)}/${slugOf(c)}/`),
  }));
  const volumes = SUBJECTS.map((s) => ({ k: s.key, n: s.name, r: s.volume, u: withBase(`/${s.key}/`) }));
  return new Response(JSON.stringify({ volumes, chapters }), { headers: { 'content-type': 'application/json' } });
};
