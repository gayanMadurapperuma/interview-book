import type { SqlItem } from '../types';

export default [
  {
    id: 'cte/layers',
    title: 'Readable layers: customer totals, then tiers',
    sql: `WITH delivered AS (
  SELECT o.user_id, oi.quantity * oi.unit_price AS amount
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
), per_user AS (
  SELECT user_id, SUM(amount) AS spend
  FROM delivered
  GROUP BY user_id
)
SELECT u.name, pu.spend,
       CASE WHEN pu.spend >= 500 THEN 'gold'
            WHEN pu.spend >= 150 THEN 'silver'
            ELSE 'bronze' END AS tier
FROM per_user pu
JOIN users u ON u.id = pu.user_id
ORDER BY pu.spend DESC;`,
  },
  {
    id: 'set/union-vs-all',
    title: 'UNION removes duplicates; UNION ALL keeps them',
    sql: `SELECT 'union' AS kind, COUNT(*) AS rows
FROM (SELECT user_id FROM orders UNION SELECT user_id FROM events) s
UNION ALL
SELECT 'union all', COUNT(*)
FROM (SELECT user_id FROM orders UNION ALL SELECT user_id FROM events) s;`,
  },
  {
    id: 'set/except',
    title: 'EXCEPT: users with activity events but no orders',
    sql: `SELECT user_id FROM events
EXCEPT
SELECT user_id FROM orders
ORDER BY user_id;`,
  },
  {
    id: 'set/intersect',
    title: 'INTERSECT: users who both logged in and ordered in January',
    sql: `SELECT user_id FROM events
WHERE event_type = 'login' AND occurred_at >= '2025-01-01' AND occurred_at < '2025-02-01'
INTERSECT
SELECT user_id FROM orders
WHERE created_at >= '2025-01-01' AND created_at < '2025-02-01'
ORDER BY user_id;`,
  },
  {
    id: 'cte/p-top-customer-share',
    title: 'The best customer\'s share of revenue',
    level: 'medium',
    prompt: 'Using delivered orders only, return the top-spending user\'s `name`, their `spend` and `share_pct`: their spend as a percentage of all delivered revenue, rounded to 1 decimal.',
    sql: `WITH per_user AS (
  SELECT o.user_id, SUM(oi.quantity * oi.unit_price) AS spend
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY o.user_id
)
SELECT u.name, pu.spend,
       ROUND(100 * pu.spend / (SELECT SUM(spend) FROM per_user), 1) AS share_pct
FROM per_user pu
JOIN users u ON u.id = pu.user_id
ORDER BY pu.spend DESC
LIMIT 1;`,
  },
  {
    id: 'set/p-active-in-march',
    title: 'Active in March',
    level: 'easy',
    prompt: 'Return the `name` of every user who either placed an order or generated any event in March 2025. Each user once, ordered by name.',
    sql: `SELECT u.name
FROM users u
WHERE u.id IN (
  SELECT user_id FROM orders WHERE created_at >= '2025-03-01' AND created_at < '2025-04-01'
  UNION
  SELECT user_id FROM events WHERE occurred_at >= '2025-03-01' AND occurred_at < '2025-04-01'
)
ORDER BY u.name;`,
  },
  {
    id: 'set/p-cart-no-purchase',
    title: 'Added to cart but never purchased',
    level: 'medium',
    prompt: 'Return the `user_id`s of users who have an `add_to_cart` event but no `purchase` event, smallest first.',
    sql: `SELECT user_id FROM events WHERE event_type = 'add_to_cart'
EXCEPT
SELECT user_id FROM events WHERE event_type = 'purchase'
ORDER BY user_id;`,
  },
] satisfies SqlItem[];
