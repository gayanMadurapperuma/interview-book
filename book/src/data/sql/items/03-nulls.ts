import type { SqlItem } from '../types';

export default [
  {
    id: 'nulls/equals-null',
    title: 'Comparing with NULL is never true',
    sql: `SELECT COUNT(*) FILTER (WHERE country = NULL)  AS eq_null,
       COUNT(*) FILTER (WHERE country IS NULL) AS is_null,
       COUNT(*) FILTER (WHERE country <> 'US') AS not_us,
       COUNT(*)                                AS all_users
FROM users;`,
  },
  {
    id: 'nulls/count-variants',
    title: 'COUNT(*), COUNT(column) and COUNT(DISTINCT …)',
    sql: `SELECT COUNT(*)                     AS rows,
       COUNT(email)                 AS with_email,
       COUNT(DISTINCT email)        AS distinct_emails,
       COUNT(DISTINCT lower(email)) AS distinct_emails_ci
FROM users;`,
  },
  {
    id: 'nulls/aggregates-skip-null',
    title: 'Aggregates skip NULLs: what does "average salary" mean?',
    sql: `SELECT COUNT(*)                            AS employees,
       COUNT(salary)                       AS with_salary,
       ROUND(AVG(salary), 2)               AS avg_known_salaries,
       ROUND(SUM(salary) / COUNT(*), 2)    AS avg_if_missing_is_zero
FROM employees;`,
  },
  {
    id: 'nulls/not-in-trap',
    title: 'The NOT IN trap: one NULL empties the result',
    sql: `-- "Users who never referred anyone" — returns nothing!
SELECT name
FROM users
WHERE id NOT IN (SELECT referred_by FROM users)
ORDER BY name;`,
  },
  {
    id: 'nulls/not-exists-fix',
    title: 'The fix: NOT EXISTS ignores NULLs',
    sql: `SELECT u.name
FROM users u
WHERE NOT EXISTS (SELECT 1 FROM users r WHERE r.referred_by = u.id)
ORDER BY u.name;`,
  },
  {
    id: 'nulls/distinct-from',
    title: 'IS DISTINCT FROM: a comparison that treats NULL as a value',
    sql: `SELECT id, discount_code,
       discount_code <> 'WELCOME10'               AS not_equal,
       discount_code IS DISTINCT FROM 'WELCOME10' AS is_distinct
FROM orders
WHERE id <= 5
ORDER BY id;`,
  },
  {
    id: 'nulls/p-missing-contact',
    title: 'Incomplete profiles',
    level: 'easy',
    prompt: 'Return the `name`, `email` and `country` of every user missing an email or a country. Order by name.',
    sql: `SELECT name, email, country
FROM users
WHERE email IS NULL OR country IS NULL
ORDER BY name;`,
  },
  {
    id: 'nulls/p-salary-label',
    title: 'Salary or "not set"',
    level: 'easy',
    prompt: 'For every employee in the Support department return `name` and `salary_label`: the salary as text, or the text `not set` when it is unknown. Order by name.',
    hint: '`COALESCE` needs both arguments to have the same type, so cast the salary to `text` first.',
    sql: `SELECT name, COALESCE(salary::text, 'not set') AS salary_label
FROM employees
WHERE department = 'Support'
ORDER BY name;`,
  },
  {
    id: 'nulls/p-cancel-rate',
    title: 'Cancellation rate without dividing by zero',
    level: 'medium',
    prompt: 'For every user (including those with no orders) return `name`, the number of orders (`orders`) and `cancel_rate`: cancelled orders divided by all orders, rounded to 2 decimals, or NULL when the user has no orders. Order by user id.',
    hint: '`NULLIF(x, 0)` turns a zero denominator into NULL, and anything divided by NULL is NULL. Count with `COUNT(o.id)`, not `COUNT(*)`, after a LEFT JOIN.',
    note: '`COUNT(*)` after a LEFT JOIN counts the NULL-extended row, so users with no orders would show 1 order.',
    sql: `SELECT u.name,
       COUNT(o.id) AS orders,
       ROUND(COUNT(o.id) FILTER (WHERE o.status = 'cancelled')::numeric
             / NULLIF(COUNT(o.id), 0), 2) AS cancel_rate
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.name
ORDER BY u.id;`,
  },
] satisfies SqlItem[];
