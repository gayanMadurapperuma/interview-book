/** Every SQL Practice query, gathered from src/data/sql/items/*.ts, plus their stored outputs. */
import type { SqlItem, Expected } from './types';
import { isOrdered } from '../../lib/sql-runner';
import expectedJson from './expected.json';

const modules = import.meta.glob<{ default: SqlItem[] }>('./items/*.ts', { eager: true });
export const SQL_ITEMS: SqlItem[] = Object.keys(modules).sort().flatMap((k) => modules[k].default);

const byId = new Map(SQL_ITEMS.map((i) => [i.id, i]));
const expected = expectedJson as Record<string, Expected>;

export function sqlItem(id: string): SqlItem {
  const item = byId.get(id);
  if (!item) throw new Error(`Unknown SQL item "${id}" — add it to src/data/sql/items/`);
  return item;
}

export const expectedFor = (id: string): Expected | undefined => expected[id];
export const isItemOrdered = (item: SqlItem) => item.ordered ?? isOrdered(item.sql);
export type { SqlItem, Expected };
