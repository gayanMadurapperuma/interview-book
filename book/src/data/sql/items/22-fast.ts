import type { SqlItem } from '../types';

/* The plan examples build a larger copy of the data inside the (rolled-back) transaction,
   so the planner has a reason to use an index. COSTS OFF keeps the plans stable. */
const big = `CREATE TEMP TABLE big_orders AS
SELECT g AS id,
       (g % 5000) + 1 AS user_id,
       timestamptz '2024-01-01' + (g % 500) * interval '1 day' + (g % 1440) * interval '1 minute' AS created_at,
       (ARRAY['placed','shipped','delivered','cancelled'])[(g % 4) + 1] AS status
FROM generate_series(1, 200000) AS g;
CREATE INDEX ON big_orders (created_at);
CREATE INDEX ON big_orders (user_id, created_at);
ANALYZE big_orders;
`;

export default [
  {
    id: 'fast/function-on-column',
    title: 'A function on the column hides the index…',
    sql: `${big}EXPLAIN (COSTS OFF)
SELECT count(*) FROM big_orders WHERE created_at::date = '2024-06-01';`,
  },
  {
    id: 'fast/sargable',
    title: '…a range on the raw column uses it',
    sql: `${big}EXPLAIN (COSTS OFF)
SELECT count(*) FROM big_orders
WHERE created_at >= '2024-06-01' AND created_at < '2024-06-02';`,
  },
  {
    id: 'fast/top-n-index',
    title: 'Latest rows per user: a composite index serves ORDER BY … LIMIT',
    sql: `${big}EXPLAIN (COSTS OFF)
SELECT id, created_at FROM big_orders
WHERE user_id = 42
ORDER BY created_at DESC
LIMIT 3;`,
  },
  {
    id: 'fast/p-keyset',
    title: 'Keyset pagination',
    level: 'medium',
    prompt: 'Page through orders by id, 5 per page. The previous page ended at id 10. Return the next page (`id`, `status`) without using OFFSET.',
    hint: '`WHERE id > last_seen ORDER BY id LIMIT 5` — it stays fast on any page because it seeks the index instead of skipping rows.',
    sql: `SELECT id, status
FROM orders
WHERE id > 10
ORDER BY id
LIMIT 5;`,
  },
  {
    id: 'fast/p-exists-not-count',
    title: 'Existence without counting',
    level: 'easy',
    prompt: 'Return the `name` of every user who has at least one shipped order, without counting their orders. Order by name.',
    note: '`WHERE (SELECT COUNT(*) …) > 0` counts every matching row; EXISTS stops at the first one.',
    sql: `SELECT u.name
FROM users u
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id AND o.status = 'shipped')
ORDER BY u.name;`,
  },
  {
    id: 'fast/p-sargable-rewrite',
    title: 'Rewrite to be sargable',
    level: 'easy',
    prompt: 'This query returns the orders placed in March 2025, but its filter can\'t use an index on `created_at`: `WHERE EXTRACT(MONTH FROM created_at) = 3 AND EXTRACT(YEAR FROM created_at) = 2025`. Write an equivalent query that can. Return `id`, ordered by id.',
    sql: `SELECT id
FROM orders
WHERE created_at >= '2025-03-01' AND created_at < '2025-04-01'
ORDER BY id;`,
  },
] satisfies SqlItem[];
