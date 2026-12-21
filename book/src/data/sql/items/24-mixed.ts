import type { SqlItem } from '../types';

export default [
  {
    id: 'mix/p-orders-histogram',
    title: 'How many users placed 0, 1, 2… orders?',
    level: 'medium',
    classic: 'like "histogram of tweets"',
    prompt: 'Return `orders_placed` (0, 1, 2, …) and the number of users with exactly that many orders of any status (`users`). Include zero. Order by orders_placed.',
    hint: 'Count per user with a LEFT JOIN (so zero appears), then group by that count.',
    sql: `WITH per_user AS (
  SELECT u.id, COUNT(o.id) AS orders_placed
  FROM users u LEFT JOIN orders o ON o.user_id = u.id
  GROUP BY u.id
)
SELECT orders_placed, COUNT(*) AS users
FROM per_user
GROUP BY orders_placed
ORDER BY orders_placed;`,
  },
  {
    id: 'mix/p-highest-per-dept',
    title: 'Highest salary in each department',
    level: 'medium',
    classic: 'LeetCode 184',
    prompt: 'Return `department`, `name` and `salary` of the highest-paid employee(s) in each department, including ties. Order by department, then name.',
    sql: `SELECT department, name, salary
FROM employees e
WHERE salary = (SELECT MAX(salary) FROM employees x WHERE x.department = e.department)
ORDER BY department, name;`,
  },
  {
    id: 'mix/p-managers-with-reports',
    title: 'Managers with at least three direct reports',
    level: 'easy',
    classic: 'like LeetCode 570',
    prompt: 'Return the `name` of every manager with at least three direct reports, and the count as `direct_reports`.',
    sql: `SELECT m.name, COUNT(*) AS direct_reports
FROM employees e
JOIN employees m ON m.id = e.manager_id
GROUP BY m.id, m.name
HAVING COUNT(*) >= 3;`,
  },
  {
    id: 'mix/p-bought-all-displays',
    title: 'Customers who bought every display',
    level: 'hard',
    classic: 'relational division',
    prompt: 'Return the `name` of every user who has ordered (any status) every product in the `displays` category.',
    hint: 'Count the distinct display products each user ordered and compare with the number of display products. Or: there is no display product they have not ordered (double NOT EXISTS).',
    sql: `SELECT u.name
FROM users u
JOIN orders o       ON o.user_id = u.id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id AND p.category = 'displays'
GROUP BY u.id, u.name
HAVING COUNT(DISTINCT p.id) = (SELECT COUNT(*) FROM products WHERE category = 'displays');`,
  },
  {
    id: 'mix/p-consecutive-months',
    title: 'Customers active in consecutive months',
    level: 'hard',
    prompt: 'Return the `name` of every user who placed non-cancelled orders in at least three consecutive calendar months, with the longest run as `months`. Order by months descending, then name.',
    hint: 'One row per user per month, then gaps and islands on months: subtract a row number of months from the month index (year × 12 + month).',
    sql: `WITH months AS (
  SELECT DISTINCT user_id,
         (EXTRACT(YEAR FROM created_at) * 12 + EXTRACT(MONTH FROM created_at))::int AS m
  FROM orders WHERE status <> 'cancelled'
), islands AS (
  SELECT user_id, m - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY m)::int AS island
  FROM months
), runs AS (
  SELECT user_id, COUNT(*) AS months FROM islands GROUP BY user_id, island
)
SELECT u.name, MAX(r.months) AS months
FROM runs r JOIN users u ON u.id = r.user_id
GROUP BY u.id, u.name
HAVING MAX(r.months) >= 3
ORDER BY months DESC, u.name;`,
  },
  {
    id: 'mix/p-discount-first-order',
    title: 'Did the discount bring new customers?',
    level: 'medium',
    prompt: 'For each discount code, return `discount_code`, the number of orders using it (`orders`), and how many of those were the customer\'s first order ever (`first_orders`). Order by discount_code.',
    sql: `WITH numbered AS (
  SELECT id, discount_code,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) AS n
  FROM orders
)
SELECT discount_code, COUNT(*) AS orders, COUNT(*) FILTER (WHERE n = 1) AS first_orders
FROM numbered
WHERE discount_code IS NOT NULL
GROUP BY discount_code
ORDER BY discount_code;`,
  },
  {
    id: 'mock/q1-weekly-buyers',
    title: 'Mock round, part 1 — weekly buyers',
    level: 'easy',
    prompt: 'For each ISO week (`week`, the Monday as a date) in which there were delivered orders, return the number of distinct buyers (`buyers`) and delivered revenue (`revenue`). Oldest first.',
    sql: `SELECT date_trunc('week', o.created_at)::date AS week,
       COUNT(DISTINCT o.user_id)        AS buyers,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'delivered'
GROUP BY 1
ORDER BY 1;`,
  },
  {
    id: 'mock/q2-monthly-growth',
    title: 'Mock round, part 2 — growth and share of revenue from repeat buyers',
    level: 'medium',
    prompt: 'For each month with delivered orders, return `month`, `revenue`, `growth_pct` versus the previous month (1 decimal, NULL for the first) and `repeat_share_pct`: the share of that month\'s revenue from customers who had a delivered order in an earlier month (1 decimal).',
    sql: `WITH lines AS (
  SELECT o.user_id, o.created_at, date_trunc('month', o.created_at)::date AS month,
         oi.quantity * oi.unit_price AS amount
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
), first_month AS (
  SELECT user_id, MIN(month) AS first_month FROM lines GROUP BY user_id
), monthly AS (
  SELECT l.month,
         SUM(l.amount) AS revenue,
         SUM(l.amount) FILTER (WHERE l.month > f.first_month) AS repeat_revenue
  FROM lines l JOIN first_month f ON f.user_id = l.user_id
  GROUP BY l.month
)
SELECT month, revenue,
       ROUND(100 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS growth_pct,
       ROUND(100 * COALESCE(repeat_revenue, 0) / revenue, 1) AS repeat_share_pct
FROM monthly
ORDER BY month;`,
  },
  {
    id: 'mock/q3-top-product-per-month',
    title: 'Mock round, part 3 — top product per month, with its share',
    level: 'hard',
    prompt: 'For each month, return the product with the highest delivered revenue (`product`, ties broken by product name), its `revenue`, and its share of that month\'s delivered revenue (`share_pct`, 1 decimal). Oldest month first.',
    sql: `WITH product_month AS (
  SELECT date_trunc('month', o.created_at)::date AS month, p.name AS product,
         SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  JOIN products p     ON p.id = oi.product_id
  WHERE o.status = 'delivered'
  GROUP BY 1, 2
), ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY month ORDER BY revenue DESC, product) AS rn,
         SUM(revenue) OVER (PARTITION BY month) AS month_revenue
  FROM product_month
)
SELECT month, product, revenue, ROUND(100 * revenue / month_revenue, 1) AS share_pct
FROM ranked
WHERE rn = 1
ORDER BY month;`,
  },
] satisfies SqlItem[];
