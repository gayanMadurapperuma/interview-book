import type { SqlItem } from '../types';

export default [
  {
    id: 'self/manager-name',
    title: 'Each employee with their manager',
    sql: `SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;`,
  },
  {
    id: 'self/product-pairs',
    title: 'Products bought together',
    sql: `SELECT a.product_id AS product_a, b.product_id AS product_b, COUNT(*) AS orders
FROM order_items a
JOIN order_items b
  ON b.order_id = a.order_id
 AND b.product_id > a.product_id      -- each unordered pair once, no self-pairs
GROUP BY a.product_id, b.product_id
ORDER BY orders DESC, product_a, product_b;`,
  },
  {
    id: 'self/p-earn-more-than-manager',
    title: 'Employees who earn more than their manager',
    level: 'easy',
    classic: 'LeetCode 181',
    prompt: 'Return the `employee` name, their salary (`salary`), their `manager` name and the manager\'s salary (`manager_salary`) for every employee paid more than their manager. Order by employee name.',
    sql: `SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary
ORDER BY e.name;`,
  },
  {
    id: 'self/p-referrals',
    title: 'Who referred whom',
    level: 'easy',
    prompt: 'For every user who was referred, return `name` and `referred_by_name`. Order by the referred user\'s id.',
    sql: `SELECT u.name, r.name AS referred_by_name
FROM users u
JOIN users r ON r.id = u.referred_by
ORDER BY u.id;`,
  },
  {
    id: 'self/p-same-day-signups',
    title: 'Users who signed up on the same day',
    level: 'medium',
    prompt: 'Return every pair of different users who signed up on the same day, once per pair, as `user_a`, `user_b` (with `user_a` having the smaller id) and `signup_date`. Order by signup date, then user_a.',
    sql: `SELECT a.name AS user_a, b.name AS user_b, a.signup_date
FROM users a
JOIN users b ON b.signup_date = a.signup_date AND b.id > a.id
ORDER BY a.signup_date, a.name;`,
  },
  {
    id: 'self/p-teammates',
    title: 'Teammates under the same manager',
    level: 'medium',
    prompt: 'Return each pair of employees who share a manager as `employee_a`, `employee_b` (smaller id first) and `manager`. Order by manager name, then employee_a, then employee_b.',
    sql: `SELECT a.name AS employee_a, b.name AS employee_b, m.name AS manager
FROM employees a
JOIN employees b ON b.manager_id = a.manager_id AND b.id > a.id
JOIN employees m ON m.id = a.manager_id
ORDER BY m.name, a.name, b.name;`,
  },
] satisfies SqlItem[];
