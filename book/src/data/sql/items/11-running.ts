import type { SqlItem } from '../types';

export default [
  {
    id: 'run/running-total',
    title: 'Daily delivered revenue and its running total',
    sql: `WITH daily AS (
  SELECT o.created_at::date AS day, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY 1
)
SELECT day, revenue,
       SUM(revenue) OVER (ORDER BY day) AS running_total
FROM daily
ORDER BY day;`,
  },
  {
    id: 'run/rows-vs-range',
    title: 'ROWS versus RANGE when the ORDER BY value repeats',
    sql: `SELECT id, occurred_at::date AS day,
       COUNT(*) OVER (ORDER BY occurred_at::date)                       AS range_default,
       COUNT(*) OVER (ORDER BY occurred_at::date, id
                      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS rows_frame
FROM events
WHERE user_id = 1 AND event_type = 'login'
ORDER BY id;`,
  },
  {
    id: 'run/moving-average',
    title: 'A 3-day moving average over a complete calendar',
    sql: `WITH days AS (
  SELECT d::date AS day
  FROM generate_series('2025-01-01'::date, '2025-01-14'::date, interval '1 day') AS g(d)
), logins AS (
  SELECT occurred_at::date AS day, COUNT(*) AS logins
  FROM events WHERE event_type = 'login'
  GROUP BY 1
)
SELECT d.day, COALESCE(l.logins, 0) AS logins,
       ROUND(AVG(COALESCE(l.logins, 0)) OVER (ORDER BY d.day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3d
FROM days d
LEFT JOIN logins l ON l.day = d.day
ORDER BY d.day;`,
  },
  {
    id: 'run/share-of-total',
    title: 'Share of total with an empty window: SUM() OVER ()',
    sql: `SELECT p.category,
       SUM(oi.quantity * oi.unit_price) AS revenue,
       ROUND(100 * SUM(oi.quantity * oi.unit_price) / SUM(SUM(oi.quantity * oi.unit_price)) OVER (), 1) AS pct
FROM order_items oi
JOIN orders o   ON o.id = oi.order_id AND o.status = 'delivered'
JOIN products p ON p.id = oi.product_id
GROUP BY p.category
ORDER BY revenue DESC;`,
  },
  {
    id: 'run/p-cumulative-per-user',
    title: 'Running spend per customer',
    level: 'medium',
    prompt: 'For every delivered order of users Ava and Fay, return `name`, `order_id`, the order total (`total`) and the customer\'s cumulative delivered spend up to and including that order (`cumulative`). Order by name, then order date.',
    sql: `WITH totals AS (
  SELECT o.id, o.user_id, o.created_at, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY o.id
)
SELECT u.name, t.id AS order_id, t.total,
       SUM(t.total) OVER (PARTITION BY t.user_id ORDER BY t.created_at) AS cumulative
FROM totals t
JOIN users u ON u.id = t.user_id
WHERE u.name IN ('Ava', 'Fay')
ORDER BY u.name, t.created_at;`,
  },
  {
    id: 'run/p-monthly-cumulative',
    title: 'Monthly revenue and year-to-date',
    level: 'easy',
    prompt: 'For each month, return `month` (first day, as a date), delivered revenue (`revenue`) and year-to-date delivered revenue (`ytd`). Oldest first.',
    hint: 'Aggregate to months first (a CTE), then run `SUM(revenue) OVER (ORDER BY month)` over the monthly rows.',
    sql: `WITH monthly AS (
  SELECT date_trunc('month', o.created_at)::date AS month,
         SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY 1
)
SELECT month, revenue, SUM(revenue) OVER (ORDER BY month) AS ytd
FROM monthly
ORDER BY month;`,
  },
  {
    id: 'run/p-reach-500',
    title: 'The order that took a customer past 500',
    level: 'hard',
    prompt: 'For each user whose cumulative delivered spend reaches at least 500, return `name`, the id of the order at which it first reached 500 (`order_id`) and the cumulative spend at that point (`cumulative`). Order by name.',
    hint: 'Compute the running total, keep rows where it is at least 500, then take the earliest such row per user.',
    sql: `WITH totals AS (
  SELECT o.id, o.user_id, o.created_at, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY o.id
), running AS (
  SELECT *, SUM(total) OVER (PARTITION BY user_id ORDER BY created_at) AS cumulative
  FROM totals
)
SELECT DISTINCT ON (r.user_id) u.name, r.id AS order_id, r.cumulative
FROM running r
JOIN users u ON u.id = r.user_id
WHERE r.cumulative >= 500
ORDER BY r.user_id, r.created_at;`,
    ordered: false,
  },
] satisfies SqlItem[];
