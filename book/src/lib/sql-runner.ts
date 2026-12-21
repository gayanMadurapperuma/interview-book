/**
 * Runs SQL Practice queries against PGlite (PostgreSQL compiled to WebAssembly).
 * Shared by the in-page playground and by tests/sql-practice.test.ts, so both
 * format and compare results the same way.
 */

export type Cell = string | null;
export interface Result { columns: string[]; rows: Cell[][] }
export type RunOutcome = ({ ok: true } & Result) | { ok: false; error: string };

/** Minimal shape of a PGlite instance, so this file needs no PGlite import. */
export interface Db {
  exec(sql: string, opts?: { rowMode?: 'array' | 'object'; parsers?: Record<number, (x: string) => unknown> }): Promise<{ fields: { name: string }[]; rows: unknown[] }[]>;
}

/** Keep these types as Postgres prints them (dates, timestamps, numerics, intervals, JSON, ranges, bigint). */
const TEXT_OIDS = [20, 114, 700, 701, 1082, 1083, 1114, 1184, 1186, 1266, 1700, 3802, 3904, 3906, 3908, 3910, 3912];
export const PARSERS: Record<number, (x: string) => string> = Object.fromEntries(TEXT_OIDS.map((o) => [o, (x: string) => x]));

export function fmt(v: unknown): Cell {
  if (v === null || v === undefined) return null;
  if (Array.isArray(v)) return `{${v.map((x) => (x === null ? 'NULL' : String(fmt(x)))).join(',')}}`;
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

/**
 * Run one or more statements inside a transaction that is always rolled back,
 * so the practice data never changes. Returns the last result that has columns.
 */
export async function run(db: Db, sql: string): Promise<RunOutcome> {
  await db.exec('BEGIN');
  try {
    const results = await db.exec(sql, { rowMode: 'array', parsers: PARSERS });
    const last = [...results].reverse().find((r) => r.fields.length) ?? results[results.length - 1];
    if (!last) return { ok: true, columns: [], rows: [] };
    return { ok: true, columns: last.fields.map((f) => f.name), rows: (last.rows as unknown[][]).map((r) => r.map(fmt)) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  } finally {
    try { await db.exec('ROLLBACK'); } catch { /* already aborted */ }
  }
}

/** Do two results hold the same rows? Column names are ignored; row order only when `ordered`. */
export function sameRows(a: Result, b: Result, ordered: boolean): boolean {
  if (a.columns.length !== b.columns.length || a.rows.length !== b.rows.length) return false;
  const key = (r: Cell[]) => JSON.stringify(r.map(normalise));
  const ka = a.rows.map(key);
  const kb = b.rows.map(key);
  if (!ordered) { ka.sort(); kb.sort(); }
  return ka.every((k, i) => k === kb[i]);
}

/** 12.50 and 12.5 are the same answer: trim trailing zeros on plain decimals. */
function normalise(c: Cell): Cell {
  if (c !== null && /^-?\d+\.\d+$/.test(c)) return c.replace(/\.?0+$/, '');
  return c;
}

/** A query's ORDER BY decides whether row order is part of the answer. */
export function isOrdered(sql: string): boolean {
  let s = sql.replace(/--.*$/gm, '').replace(/'[^']*'/g, "''");
  while (/\([^()]*\)/.test(s)) s = s.replace(/\([^()]*\)/g, ' ');   // drop OVER (… ORDER BY …) and subqueries
  return /\border\s+by\b/i.test(s.split(/;\s*(?=\S)/).pop() ?? s);
}
