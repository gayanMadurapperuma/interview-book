import type { SqlItem } from '../types';

export default [
  {
    id: 'schema/row-counts',
    title: 'How big is each table?',
    sql: `SELECT 'users' AS table_name, COUNT(*) AS row_count FROM users
UNION ALL SELECT 'products',      COUNT(*) FROM products
UNION ALL SELECT 'orders',        COUNT(*) FROM orders
UNION ALL SELECT 'order_items',   COUNT(*) FROM order_items
UNION ALL SELECT 'payments',      COUNT(*) FROM payments
UNION ALL SELECT 'events',        COUNT(*) FROM events
UNION ALL SELECT 'employees',     COUNT(*) FROM employees
UNION ALL SELECT 'subscriptions', COUNT(*) FROM subscriptions
UNION ALL SELECT 'bookings',      COUNT(*) FROM bookings;`,
  },
  {
    id: 'schema/users',
    title: 'The users table',
    sql: `SELECT * FROM users ORDER BY id;`,
  },
  {
    id: 'schema/orders-peek',
    title: 'Orders with their item count and total',
    sql: `SELECT o.id, o.user_id, o.status, o.created_at::date AS day,
       COUNT(oi.product_id)                         AS items,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id
ORDER BY o.id;`,
  },
  {
    id: 'schema/logical-order',
    title: 'Logical order in action: an alias from SELECT works in ORDER BY, not in WHERE',
    sql: `SELECT name, price * 0.9 AS sale_price
FROM products
WHERE price * 0.9 > 100      -- WHERE runs before SELECT, so repeat the expression
ORDER BY sale_price DESC, name;  -- ORDER BY runs after SELECT, so the alias is visible`,
  },
  {
    id: 'schema/p-products-by-category',
    title: 'Products per category',
    level: 'easy',
    prompt: 'For each product `category`, return the number of products (`products`) and the cheapest list price (`min_price`). Order by category name.',
    sql: `SELECT category, COUNT(*) AS products, MIN(price) AS min_price
FROM products
GROUP BY category
ORDER BY category;`,
  },
  {
    id: 'schema/p-having',
    title: 'Customers with three or more orders',
    level: 'easy',
    prompt: 'Return the `name` and number of orders (`orders`) of every user who has placed at least three orders of any status. Order by orders descending, then name.',
    hint: 'Filtering on an aggregate belongs in `HAVING`, which runs after `GROUP BY`.',
    sql: `SELECT u.name, COUNT(*) AS orders
FROM users u
JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.name
HAVING COUNT(*) >= 3
ORDER BY orders DESC, u.name;`,
  },
] satisfies SqlItem[];
