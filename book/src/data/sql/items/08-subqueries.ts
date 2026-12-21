import type { SqlItem } from '../types';

export default [
  {
    id: 'sub/scalar',
    title: 'Scalar subquery: products priced above the average',
    sql: `SELECT name, price,
       (SELECT ROUND(AVG(price), 2) FROM products) AS avg_price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC, name;`,
  },
  {
    id: 'sub/correlated',
    title: 'Correlated subquery: compare each row with its own group',
    sql: `SELECT e.name, e.department, e.salary,
       (SELECT ROUND(AVG(x.salary), 0)
        FROM employees x
        WHERE x.department = e.department) AS dept_avg
FROM employees e
WHERE e.department IN ('Engineering', 'Sales')
ORDER BY e.department, e.salary DESC, e.name;`,
  },
  {
    id: 'sub/exists',
    title: 'EXISTS: users who had a payment fail',
    sql: `SELECT u.name
FROM users u
WHERE EXISTS (
  SELECT 1
  FROM orders o
  JOIN payments p ON p.order_id = o.id
  WHERE o.user_id = u.id AND p.status = 'failed'
)
ORDER BY u.name;`,
  },
  {
    id: 'sub/derived-table',
    title: 'A subquery in FROM (derived table)',
    sql: `SELECT spend_band, COUNT(*) AS customers
FROM (
  SELECT o.user_id,
         CASE WHEN SUM(oi.quantity * oi.unit_price) >= 500 THEN '500+' ELSE 'under 500' END AS spend_band
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY o.user_id
) per_user
GROUP BY spend_band
ORDER BY spend_band;`,
  },
  {
    id: 'sub/p-second-highest',
    title: 'Second highest salary',
    level: 'medium',
    classic: 'LeetCode 176',
    prompt: 'Return the second highest distinct salary as `second_highest_salary`. If there is none, the query should return NULL (one row).',
    hint: 'The maximum of the salaries below the maximum. An aggregate over no rows still returns one row with NULL.',
    note: 'Alternatives: `SELECT DISTINCT salary … ORDER BY salary DESC OFFSET 1 LIMIT 1` wrapped in a scalar subquery, or `DENSE_RANK() = 2`. Ties at the top and NULL salaries are what interviewers probe.',
    sql: `SELECT MAX(salary) AS second_highest_salary
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
  },
  {
    id: 'sub/p-above-dept-average',
    title: 'Paid above their department average',
    level: 'medium',
    prompt: 'Return `name`, `department` and `salary` of employees paid more than the average salary of their own department. Order by department, then salary descending.',
    sql: `SELECT e.name, e.department, e.salary
FROM employees e
WHERE e.salary > (SELECT AVG(x.salary) FROM employees x WHERE x.department = e.department)
ORDER BY e.department, e.salary DESC;`,
  },
  {
    id: 'sub/p-latest-order',
    title: 'Each customer\'s latest order',
    level: 'medium',
    prompt: 'For each user with orders, return `name`, the id of their most recent order (`order_id`) and its `created_at`. Order by name.',
    hint: 'Match each order to the maximum `created_at` for its user with a correlated subquery. (The window-function version comes in the ranking chapter.)',
    sql: `SELECT u.name, o.id AS order_id, o.created_at
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.created_at = (SELECT MAX(x.created_at) FROM orders x WHERE x.user_id = o.user_id)
ORDER BY u.name;`,
  },
] satisfies SqlItem[];
