import type { SqlItem } from '../types';

export default [
  {
    id: 'joins/left-keeps-all',
    title: 'LEFT JOIN keeps users with no orders',
    sql: `SELECT u.name, COUNT(o.id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.name
ORDER BY orders, u.name;`,
  },
  {
    id: 'joins/on-vs-where',
    title: 'A condition in ON keeps the outer rows; the same condition in WHERE removes them',
    sql: `SELECT u.name,
       COUNT(o.id) AS cancelled_orders
FROM users u
LEFT JOIN orders o
  ON o.user_id = u.id
 AND o.status = 'cancelled'      -- in ON: users without cancellations stay, with 0
GROUP BY u.id, u.name
ORDER BY cancelled_orders DESC, u.name
LIMIT 4;`,
  },
  {
    id: 'joins/fan-out-bug',
    title: 'Fan-out: joining two one-to-many tables multiplies rows',
    sql: `-- WRONG: each item row is repeated once per payment, and vice versa
SELECT o.id,
       SUM(oi.quantity * oi.unit_price) AS item_total,
       SUM(p.amount)                    AS paid
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN payments p     ON p.order_id = o.id AND p.status = 'succeeded'
WHERE o.id IN (1, 9, 13)
GROUP BY o.id
ORDER BY o.id;`,
  },
  {
    id: 'joins/fan-out-fix',
    title: 'The fix: aggregate each side to the order grain, then join',
    sql: `WITH items AS (
  SELECT order_id, SUM(quantity * unit_price) AS item_total
  FROM order_items GROUP BY order_id
), paid AS (
  SELECT order_id, SUM(amount) AS paid
  FROM payments WHERE status = 'succeeded' GROUP BY order_id
)
SELECT o.id, i.item_total, p.paid
FROM orders o
JOIN items i ON i.order_id = o.id
JOIN paid  p ON p.order_id = o.id
WHERE o.id IN (1, 9, 13)
ORDER BY o.id;`,
  },
  {
    id: 'joins/anti-join',
    title: 'Anti-join: products that have never been ordered',
    sql: `SELECT p.name
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id);`,
  },
  {
    id: 'joins/semi-join',
    title: 'Semi-join: users who bought audio, each listed once',
    sql: `SELECT u.name
FROM users u
WHERE EXISTS (
  SELECT 1
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  JOIN products p     ON p.id = oi.product_id
  WHERE o.user_id = u.id AND p.category = 'audio'
)
ORDER BY u.name;`,
  },
  {
    id: 'joins/p-never-ordered',
    title: 'Customers who never ordered',
    level: 'easy',
    classic: 'LeetCode 183',
    prompt: 'Return the `name` of every user who has never placed an order. Order by name.',
    sql: `SELECT u.name
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL
ORDER BY u.name;`,
    note: 'The LEFT JOIN … WHERE right.id IS NULL form and NOT EXISTS are both anti-joins; Postgres plans them the same way.',
  },
  {
    id: 'joins/p-billed-vs-paid',
    title: 'Orders where the money does not add up',
    level: 'medium',
    prompt: 'For each order, compare `billed` (sum of `quantity * unit_price`, 0 if no items) with `paid` (sum of succeeded payments, 0 if none). Return `order_id`, `status`, `billed` and `paid` for orders where they differ. Order by order id.',
    hint: 'Aggregate items and payments separately, LEFT JOIN both to orders, and COALESCE the missing sides to 0.',
    sql: `WITH items AS (
  SELECT order_id, SUM(quantity * unit_price) AS billed
  FROM order_items GROUP BY order_id
), paid AS (
  SELECT order_id, SUM(amount) AS paid
  FROM payments WHERE status = 'succeeded' GROUP BY order_id
)
SELECT o.id AS order_id, o.status,
       COALESCE(i.billed, 0) AS billed,
       COALESCE(p.paid, 0)   AS paid
FROM orders o
LEFT JOIN items i ON i.order_id = o.id
LEFT JOIN paid  p ON p.order_id = o.id
WHERE COALESCE(i.billed, 0) <> COALESCE(p.paid, 0)
ORDER BY o.id;`,
  },
  {
    id: 'joins/p-buyers-per-category',
    title: 'Distinct buyers per category',
    level: 'medium',
    prompt: 'For every product category — including categories nobody has bought from — return `category` and the number of distinct users who ordered it (`buyers`), counting orders of any status. Order by buyers descending, then category.',
    sql: `SELECT p.category, COUNT(DISTINCT o.user_id) AS buyers
FROM products p
LEFT JOIN order_items oi ON oi.product_id = p.id
LEFT JOIN orders o       ON o.id = oi.order_id
GROUP BY p.category
ORDER BY buyers DESC, p.category;`,
  },
] satisfies SqlItem[];
