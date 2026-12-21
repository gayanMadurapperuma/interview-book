import type { SqlItem } from '../types';

export default [
  {
    id: 'filter/case-bands',
    title: 'CASE: put each product in a price band',
    sql: `SELECT name, price,
       CASE
         WHEN price < 50  THEN 'budget'
         WHEN price < 150 THEN 'mid'
         ELSE 'premium'
       END AS band
FROM products
ORDER BY price, name;`,
  },
  {
    id: 'filter/filter-clause',
    title: 'FILTER: several conditional counts in one pass',
    sql: `SELECT COUNT(*)                                       AS orders,
       COUNT(*) FILTER (WHERE status = 'delivered')   AS delivered,
       COUNT(*) FILTER (WHERE status IN ('cancelled', 'refunded')) AS lost,
       COUNT(*) FILTER (WHERE discount_code IS NOT NULL) AS discounted
FROM orders;`,
  },
  {
    id: 'filter/ilike-and-in',
    title: 'Pattern matching and lists',
    sql: `SELECT name, email, country
FROM users
WHERE email ILIKE 'ava@%'          -- case-insensitive LIKE (Postgres)
   OR country IN ('JP', 'FR')
ORDER BY name;`,
  },
  {
    id: 'filter/p-order-size',
    title: 'Small, medium and large orders',
    level: 'medium',
    prompt: 'Label every order that has items by its total (`quantity * unit_price` summed): `small` under 50, `medium` from 50 up to but not including 200, `large` from 200. Return `size` and the number of orders (`orders`), ordered small, medium, large.',
    hint: 'Compute order totals in a CTE first. To sort by a custom order, `ORDER BY` a CASE or `array_position(ARRAY[...], size)`.',
    sql: `WITH totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM order_items
  GROUP BY order_id
), sized AS (
  SELECT CASE WHEN total < 50 THEN 'small' WHEN total < 200 THEN 'medium' ELSE 'large' END AS size
  FROM totals
)
SELECT size, COUNT(*) AS orders
FROM sized
GROUP BY size
ORDER BY array_position(ARRAY['small', 'medium', 'large'], size);`,
  },
  {
    id: 'filter/p-weekend-orders',
    title: 'Weekend orders',
    level: 'easy',
    prompt: 'Return the `id`, the day name (`day`, e.g. `Saturday`) and `status` of every order created on a Saturday or Sunday (UTC). Order by id.',
    hint: '`EXTRACT(ISODOW FROM ts)` is 6 for Saturday and 7 for Sunday. `trim(to_char(ts, \'Day\'))` gives the name.',
    sql: `SELECT id, trim(to_char(created_at, 'Day')) AS day, status
FROM orders
WHERE EXTRACT(ISODOW FROM created_at) IN (6, 7)
ORDER BY id;`,
  },
  {
    id: 'filter/p-discount-share',
    title: 'Share of discounted orders per month',
    level: 'medium',
    prompt: 'For each month with orders, return `month` (first day, as a date), `orders`, and `discounted_pct`: the percentage of that month\'s orders that used a discount code, rounded to 1 decimal. Oldest month first.',
    sql: `SELECT date_trunc('month', created_at)::date AS month,
       COUNT(*) AS orders,
       ROUND(100.0 * COUNT(*) FILTER (WHERE discount_code IS NOT NULL) / COUNT(*), 1) AS discounted_pct
FROM orders
GROUP BY 1
ORDER BY 1;`,
  },
] satisfies SqlItem[];
