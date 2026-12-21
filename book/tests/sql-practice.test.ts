/**
 * SQL Practice: every worked query and model solution runs against real Postgres
 * (PGlite) seeded with the practice dataset, and returns exactly the output stored
 * in src/data/sql/expected.json — the table readers see under each query.
 *
 * After writing or changing a query, regenerate the stored outputs and review the diff:
 *   UPDATE_SQL=1 npx vitest run tests/sql-practice.test.ts
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { SQL_ITEMS, isItemOrdered } from '../src/data/sql';
import { run, sameRows, isOrdered, type Db, type Result } from '../src/lib/sql-runner';

const dir = fileURLToPath(new URL('../src/data/sql/', import.meta.url));
const expectedPath = join(dir, 'expected.json');
const stored: Record<string, Result> = JSON.parse(readFileSync(expectedPath, 'utf8'));
const updating = Boolean(process.env.UPDATE_SQL);
const chaptersDir = fileURLToPath(new URL('../src/content/sql/', import.meta.url));

let db: Db;
const outputs: Record<string, Result> = {};

beforeAll(async () => {
  const pg = new PGlite();
  await pg.exec(readFileSync(join(dir, 'schema.sql'), 'utf8'));
  await pg.exec(readFileSync(join(dir, 'seed.sql'), 'utf8'));
  db = pg as unknown as Db;
  for (const item of SQL_ITEMS) {
    const res = await run(db, item.sql);
    if (res.ok) outputs[item.id] = { columns: res.columns, rows: res.rows };
    else outputs[item.id] = { columns: ['ERROR'], rows: [[res.error]] };
  }
  if (updating) {
    const sorted = Object.fromEntries(Object.keys(outputs).sort().map((k) => [k, outputs[k]]));
    writeFileSync(expectedPath, `${JSON.stringify(sorted, null, 1)}\n`);
  }
}, 120_000);

describe('SQL practice items', () => {
  it('have unique ids', () => {
    const ids = SQL_ITEMS.map((i) => i.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  for (const item of SQL_ITEMS) {
    it(`${item.id} runs and matches its stored output`, () => {
      const out = outputs[item.id];
      expect(out.columns[0] === 'ERROR' ? out.rows[0][0] : 'ok').toBe('ok');
      if (updating) return;
      const want = stored[item.id];
      expect(want, 'no stored output: run with UPDATE_SQL=1').toBeDefined();
      expect(out.columns).toEqual(want.columns);
      // ordered answers must match row for row; unordered ones as a set of rows
      if (isItemOrdered(item)) expect(out.rows).toEqual(want.rows);
      else expect(sameRows(out, want, false)).toBe(true);
    });
  }

  it('every item is used by a chapter, and every chapter id exists', () => {
    const used: string[] = [];
    for (const f of readdirSync(chaptersDir)) {
      const text = readFileSync(join(chaptersDir, f), 'utf8');
      for (const m of text.matchAll(/<Sql(?:Example|Problem)\s+id="([^"]+)"/g)) used.push(m[1]);
    }
    const ids = new Set(SQL_ITEMS.map((i) => i.id));
    expect(used.filter((u) => !ids.has(u))).toEqual([]);
    expect(SQL_ITEMS.map((i) => i.id).filter((id) => !used.includes(id))).toEqual([]);
    expect(used.filter((u, i) => used.indexOf(u) !== i)).toEqual([]);
  });

  it('no stored output is left over from a deleted item', () => {
    const ids = new Set(SQL_ITEMS.map((i) => i.id));
    expect(Object.keys(stored).filter((k) => !ids.has(k))).toEqual(updating ? Object.keys(stored).filter((k) => !ids.has(k)) : []);
  });
});

describe('sql runner', () => {
  it('compares rows with and without order, ignoring trailing decimal zeros', () => {
    const a = { columns: ['x', 'y'], rows: [['1', '2.50'], ['3', null]] };
    const b = { columns: ['p', 'q'], rows: [['3', null], ['1', '2.5']] };
    expect(sameRows(a, b, false)).toBe(true);
    expect(sameRows(a, b, true)).toBe(false);
  });

  it('detects a top-level ORDER BY but not one inside a window or subquery', () => {
    expect(isOrdered('SELECT a FROM t ORDER BY a')).toBe(true);
    expect(isOrdered('SELECT a, row_number() OVER (ORDER BY a) FROM t')).toBe(false);
    expect(isOrdered('SELECT * FROM (SELECT a FROM t ORDER BY a LIMIT 3) s')).toBe(false);
  });

  it('rolls every run back, so the data never changes', async () => {
    await run(db, 'DELETE FROM payments');
    const res = await run(db, 'SELECT count(*) FROM payments');
    expect(res.ok && res.rows[0][0]).toBe('21');
  });

  it('reports errors instead of throwing', async () => {
    const res = await run(db, 'SELECT nope FROM users');
    expect(res.ok).toBe(false);
  });
});
