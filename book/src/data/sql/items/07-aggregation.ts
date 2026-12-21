import type { SqlItem } from '../types';

export default [
  {
    id: 'agg/revenue-by-category',
    title: 'Delivered revenue by category',
    sql: `SELECT p.category,
       SUM(oi.quantity * oi.unit_price) AS revenue,
       SUM(oi.quantity)                 AS units
FROM order_items oi
JOIN orders o   ON o.id = oi.order_id AND o.status = 'delivered'
JOIN products p ON p.id = oi.product_id
GROUP BY p.category
ORDER BY revenue DESC;`,
  },
  {
    id: 'agg/pivot',
    title: 'Pivot: one column per category with SUM … FILTER',
    sql: `SELECT date_trunc('month', o.created_at)::date AS month,
       SUM(oi.quantity * oi.unit_price) FILTER (WHERE p.category = 'accessories') AS accessories,
       SUM(oi.quantity * oi.unit_price) FILTER (WHERE p.category = 'displays')    AS displays,
       SUM(oi.quantity * oi.unit_price) FILTER (WHERE p.category = 'audio')       AS audio,
       SUM(oi.quantity * oi.unit_price) FILTER (WHERE p.category = 'video')       AS video
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
WHERE o.status = 'delivered'
GROUP BY 1
ORDER BY 1;`,
  },
  {
    id: 'agg/rollup',
    title: 'Subtotals and a grand total with ROLLUP',
    sql: `SELECT COALESCE(p.category, 'ALL') AS category,
       COALESCE(p.name, 'subtotal')    AS product,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items oi
JOIN orders o   ON o.id = oi.order_id AND o.status = 'delivered'
JOIN products p ON p.id = oi.product_id
WHERE p.category IN ('audio', 'displays')
GROUP BY ROLLUP (p.category, p.name)
ORDER BY p.category NULLS LAST, p.name NULLS LAST;`,
  },
  {
    id: 'agg/string-agg',
    title: 'Collapse rows into a list with string_agg',
    sql: `SELECT u.name,
       string_agg(DISTINCT p.name, ', ' ORDER BY p.name) AS products_bought
FROM users u
JOIN orders o       ON o.user_id = u.id AND o.status = 'delivered'
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
GROUP BY u.id, u.name
ORDER BY u.name;`,
  },
  {
    id: 'agg/p-status-by-month',
    title: 'Order statuses by month',
    level: 'medium',
    prompt: 'Return one row per month (`month`, first day as a date) with the number of orders in each status as columns `placed`, `shipped`, `delivered`, `cancelled`, `refunded`. Oldest month first.',
    sql: `SELECT date_trunc('month', created_at)::date AS month,
       COUNT(*) FILTER (WHERE status = 'placed')    AS placed,
       COUNT(*) FILTER (WHERE status = 'shipped')   AS shipped,
       COUNT(*) FILTER (WHERE status = 'delivered') AS delivered,
       COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled,
       COUNT(*) FILTER (WHERE status = 'refunded')  AS refunded
FROM orders
GROUP BY 1
ORDER BY 1;`,
  },
  {
    id: 'agg/p-multi-category-buyers',
    title: 'Customers who buy across categories',
    level: 'medium',
    prompt: 'Return the `name` of every user whose orders (any status) include products from at least three different categories, with the number of categories as `categories`. Order by categories descending, then name.',
    sql: `SELECT u.name, COUNT(DISTINCT p.category) AS categories
FROM users u
JOIN orders o       ON o.user_id = u.id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
GROUP BY u.id, u.name
HAVING COUNT(DISTINCT p.category) >= 3
ORDER BY categories DESC, u.name;`,
  },
  {
    id: 'agg/p-logins-by-device',
    title: 'Logins and users by device',
    level: 'easy',
    prompt: 'From login events, return each `device` (the `device` key of `properties`), the number of logins (`logins`) and the number of distinct users (`users`). Order by logins descending, then device.',
    hint: '`properties ->> \'device\'` reads a JSONB key as text.',
    sql: `SELECT properties ->> 'device' AS device,
       COUNT(*)                AS logins,
       COUNT(DISTINCT user_id) AS users
FROM events
WHERE event_type = 'login'
GROUP BY 1
ORDER BY logins DESC, device;`,
  },
  {
    id: 'agg/p-payment-methods',
    title: 'Payment success rate by method',
    level: 'medium',
    prompt: 'For each payment `method`, return the number of attempts (`attempts`), succeeded attempts (`succeeded`) and `success_pct` (succeeded as a percentage of attempts, rounded to 1 decimal). Order by method.',
    sql: `SELECT method,
       COUNT(*) AS attempts,
       COUNT(*) FILTER (WHERE status = 'succeeded') AS succeeded,
       ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'succeeded') / COUNT(*), 1) AS success_pct
FROM payments
GROUP BY method
ORDER BY method;`,
  },
] satisfies SqlItem[];
