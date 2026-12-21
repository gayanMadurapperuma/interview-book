import type { SqlItem } from '../types';

export default [
  {
    id: 'solving/step1-grain',
    title: 'Step 1 — fix the grain: one row per delivered order',
    sql: `SELECT o.id, o.user_id, o.created_at
FROM orders o
WHERE o.status = 'delivered'
ORDER BY o.id
LIMIT 5;`,
  },
  {
    id: 'solving/step2-join',
    title: 'Step 2 — bring in the columns you need, and check the row count',
    sql: `SELECT o.id AS order_id, u.country, oi.quantity * oi.unit_price AS line_total
FROM orders o
JOIN users u        ON u.id = o.user_id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'delivered'
ORDER BY o.id, oi.product_id
LIMIT 6;`,
  },
  {
    id: 'solving/step3-aggregate',
    title: 'Step 3 — aggregate to the grain the question asks for',
    sql: `SELECT COALESCE(u.country, 'unknown') AS country,
       COUNT(DISTINCT o.id)              AS orders,
       SUM(oi.quantity * oi.unit_price)  AS revenue
FROM orders o
JOIN users u        ON u.id = o.user_id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'delivered'
GROUP BY COALESCE(u.country, 'unknown')
ORDER BY revenue DESC, country;`,
  },
  {
    id: 'solving/p-signups-per-month',
    title: 'Sign-ups per month',
    level: 'easy',
    prompt: 'Return each month that had sign-ups (as the first day of the month, column `month`) and the number of users who signed up in it (`signups`), oldest month first.',
    hint: '`date_trunc(\'month\', signup_date)` gives the first instant of the month; cast it back to `date`.',
    sql: `SELECT date_trunc('month', signup_date)::date AS month,
       COUNT(*) AS signups
FROM users
GROUP BY 1
ORDER BY 1;`,
  },
  {
    id: 'solving/p-avg-order-value',
    title: 'Average delivered order value',
    level: 'easy',
    prompt: 'What is the average value of a delivered order, where an order\'s value is the sum of `quantity * unit_price` over its items? Return one column `avg_order_value`, rounded to 2 decimals.',
    hint: 'Two levels of aggregation: first a total per order, then the average of those totals. Averaging line items directly gives the wrong answer.',
    note: 'Averaging the line items (`AVG(quantity * unit_price)`) would weight multi-item orders more heavily: that is a different question.',
    sql: `WITH order_totals AS (
  SELECT o.id, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY o.id
)
SELECT ROUND(AVG(total), 2) AS avg_order_value
FROM order_totals;`,
  },
] satisfies SqlItem[];
