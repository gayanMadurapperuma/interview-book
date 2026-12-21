import type { SqlItem } from '../types';

export default [
  {
    id: 'rank/three-functions',
    title: 'ROW_NUMBER, RANK and DENSE_RANK on tied prices',
    sql: `SELECT name, price,
       ROW_NUMBER() OVER (ORDER BY price DESC, name) AS row_number,
       RANK()       OVER (ORDER BY price DESC)       AS rank,
       DENSE_RANK() OVER (ORDER BY price DESC)       AS dense_rank
FROM products
ORDER BY price DESC, name
LIMIT 6;`,
  },
  {
    id: 'rank/top-n-per-group',
    title: 'Top two products by revenue in each category',
    sql: `WITH revenue AS (
  SELECT p.category, p.name, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM order_items oi
  JOIN orders o   ON o.id = oi.order_id AND o.status = 'delivered'
  JOIN products p ON p.id = oi.product_id
  GROUP BY p.category, p.name
), ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, name) AS rn
  FROM revenue
)
SELECT category, name, revenue
FROM ranked
WHERE rn <= 2
ORDER BY category, rn;`,
  },
  {
    id: 'rank/distinct-on',
    title: 'Postgres shortcut for "one row per group": DISTINCT ON',
    sql: `SELECT DISTINCT ON (user_id) user_id, id AS latest_order_id, created_at
FROM orders
ORDER BY user_id, created_at DESC;`,
  },
  {
    id: 'rank/ntile',
    title: 'NTILE and PERCENT_RANK: where does each customer sit?',
    sql: `WITH spend AS (
  SELECT o.user_id, SUM(oi.quantity * oi.unit_price) AS spend
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY o.user_id
)
SELECT u.name, s.spend,
       NTILE(3) OVER (ORDER BY s.spend DESC)                       AS tercile,
       ROUND(PERCENT_RANK() OVER (ORDER BY s.spend)::numeric, 2)   AS pct_rank
FROM spend s JOIN users u ON u.id = s.user_id
ORDER BY s.spend DESC;`,
  },
  {
    id: 'rank/p-top3-salaries',
    title: 'Top three salaries in each department',
    level: 'hard',
    classic: 'LeetCode 185',
    prompt: 'For each department, return the employees whose salary is among the department\'s three highest distinct salaries: `department`, `name`, `salary`. Ignore employees whose salary is unknown. Order by department, salary descending, then name.',
    hint: '`DENSE_RANK` so tied salaries share a place. Careful: in descending order Postgres sorts NULLs first.',
    note: 'Without excluding NULLs (or `ORDER BY salary DESC NULLS LAST`), Xavi\'s unknown salary would rank first in Support.',
    sql: `WITH ranked AS (
  SELECT department, name, salary,
         DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS r
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT department, name, salary
FROM ranked
WHERE r <= 3
ORDER BY department, salary DESC, name;`,
  },
  {
    id: 'rank/p-first-order',
    title: 'Each customer\'s first delivered order',
    level: 'medium',
    prompt: 'For every user with a delivered order, return `name`, the id of their earliest delivered order (`first_order_id`) and its date (`first_order_date`). Order by first_order_date.',
    sql: `WITH ranked AS (
  SELECT user_id, id, created_at,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) AS rn
  FROM orders
  WHERE status = 'delivered'
)
SELECT u.name, r.id AS first_order_id, r.created_at::date AS first_order_date
FROM ranked r
JOIN users u ON u.id = r.user_id
WHERE r.rn = 1
ORDER BY first_order_date;`,
  },
  {
    id: 'rank/p-third-price',
    title: 'Products at the third highest price',
    level: 'medium',
    prompt: 'Return the `name` and `price` of every product whose list price is the third highest distinct price. Order by name.',
    sql: `SELECT name, price
FROM (
  SELECT name, price, DENSE_RANK() OVER (ORDER BY price DESC) AS r
  FROM products
) t
WHERE r = 3
ORDER BY name;`,
  },
  {
    id: 'rank/p-best-seller-per-month',
    title: 'Best-selling product each month',
    level: 'hard',
    prompt: 'For each month, return the product(s) with the most units sold across non-cancelled orders: `month` (first day, as a date), `product` and `units`. Include all products tied for first. Order by month, then product.',
    sql: `WITH units AS (
  SELECT date_trunc('month', o.created_at)::date AS month, p.name AS product, SUM(oi.quantity) AS units
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  JOIN products p     ON p.id = oi.product_id
  WHERE o.status <> 'cancelled'
  GROUP BY 1, 2
), ranked AS (
  SELECT *, RANK() OVER (PARTITION BY month ORDER BY units DESC) AS r
  FROM units
)
SELECT month, product, units
FROM ranked
WHERE r = 1
ORDER BY month, product;`,
  },
] satisfies SqlItem[];
