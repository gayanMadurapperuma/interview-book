import type { SqlItem } from '../types';

export default [
  {
    id: 'coh/cohort-table',
    title: 'Monthly cohort retention: who ordered again N months after signing up?',
    sql: `WITH cohort AS (
  SELECT id AS user_id, date_trunc('month', signup_date)::date AS cohort_month
  FROM users
), activity AS (
  SELECT DISTINCT user_id, date_trunc('month', created_at)::date AS active_month
  FROM orders
  WHERE status <> 'cancelled'
), offsets AS (
  SELECT c.cohort_month, a.user_id,
         (EXTRACT(YEAR FROM age(a.active_month, c.cohort_month)) * 12
          + EXTRACT(MONTH FROM age(a.active_month, c.cohort_month)))::int AS month_n
  FROM cohort c JOIN activity a ON a.user_id = c.user_id
)
SELECT c.cohort_month,
       COUNT(DISTINCT c.user_id)                                  AS users,
       COUNT(DISTINCT o.user_id) FILTER (WHERE o.month_n = 0)     AS m0,
       COUNT(DISTINCT o.user_id) FILTER (WHERE o.month_n = 1)     AS m1,
       COUNT(DISTINCT o.user_id) FILTER (WHERE o.month_n = 2)     AS m2,
       COUNT(DISTINCT o.user_id) FILTER (WHERE o.month_n = 3)     AS m3
FROM cohort c
LEFT JOIN offsets o ON o.user_id = c.user_id
GROUP BY c.cohort_month
ORDER BY c.cohort_month;`,
  },
  {
    id: 'coh/funnel',
    title: 'A funnel: how many users reached each step?',
    sql: `WITH steps(step_no, event_type) AS (
  VALUES (1, 'page_view'), (2, 'add_to_cart'), (3, 'checkout'), (4, 'purchase')
)
SELECT s.step_no, s.event_type, COUNT(DISTINCT e.user_id) AS users
FROM steps s
LEFT JOIN events e ON e.event_type = s.event_type
GROUP BY s.step_no, s.event_type
ORDER BY s.step_no;`,
  },
  {
    id: 'coh/ordered-funnel',
    title: 'A strict funnel: each step must happen after the previous one',
    sql: `WITH firsts AS (
  SELECT user_id,
         MIN(occurred_at) FILTER (WHERE event_type = 'page_view')   AS viewed,
         MIN(occurred_at) FILTER (WHERE event_type = 'add_to_cart') AS carted,
         MIN(occurred_at) FILTER (WHERE event_type = 'checkout')    AS checked_out,
         MIN(occurred_at) FILTER (WHERE event_type = 'purchase')    AS purchased
  FROM events
  GROUP BY user_id
)
SELECT COUNT(viewed)                                                     AS viewed,
       COUNT(*) FILTER (WHERE carted > viewed)                           AS carted,
       COUNT(*) FILTER (WHERE checked_out > carted AND carted > viewed) AS checked_out,
       COUNT(*) FILTER (WHERE purchased > checked_out AND checked_out > carted AND carted > viewed) AS purchased
FROM firsts;`,
  },
  {
    id: 'coh/p-repeat-rate',
    title: 'Repeat purchase rate',
    level: 'easy',
    prompt: 'Among users with at least one delivered order, what percentage have two or more? Return `customers`, `repeat_customers` and `repeat_pct` (rounded to 1 decimal).',
    sql: `WITH per_user AS (
  SELECT user_id, COUNT(*) AS orders
  FROM orders WHERE status = 'delivered'
  GROUP BY user_id
)
SELECT COUNT(*) AS customers,
       COUNT(*) FILTER (WHERE orders >= 2) AS repeat_customers,
       ROUND(100.0 * COUNT(*) FILTER (WHERE orders >= 2) / COUNT(*), 1) AS repeat_pct
FROM per_user;`,
  },
  {
    id: 'coh/p-new-vs-returning',
    title: 'New versus returning customers by month',
    level: 'medium',
    prompt: 'For each month, count customers placing an order (any status except cancelled) who were ordering for the first time ever (`new_customers`) and those who had ordered in an earlier month (`returning_customers`). Return `month` and both counts, oldest first.',
    sql: `WITH monthly AS (
  SELECT DISTINCT user_id, date_trunc('month', created_at)::date AS month
  FROM orders WHERE status <> 'cancelled'
), firsts AS (
  SELECT user_id, MIN(month) AS first_month FROM monthly GROUP BY user_id
)
SELECT m.month,
       COUNT(*) FILTER (WHERE m.month = f.first_month) AS new_customers,
       COUNT(*) FILTER (WHERE m.month > f.first_month) AS returning_customers
FROM monthly m JOIN firsts f ON f.user_id = m.user_id
GROUP BY m.month
ORDER BY m.month;`,
  },
  {
    id: 'coh/p-step-conversion',
    title: 'Step-to-step funnel conversion',
    level: 'medium',
    prompt: 'Using the simple funnel (distinct users with each event type: page_view, add_to_cart, checkout, purchase), return `step_no`, `event_type`, `users` and `pct_of_previous`: users as a percentage of the previous step, rounded to 1 decimal (NULL for the first step).',
    sql: `WITH steps(step_no, event_type) AS (
  VALUES (1, 'page_view'), (2, 'add_to_cart'), (3, 'checkout'), (4, 'purchase')
), counts AS (
  SELECT s.step_no, s.event_type, COUNT(DISTINCT e.user_id) AS users
  FROM steps s LEFT JOIN events e ON e.event_type = s.event_type
  GROUP BY s.step_no, s.event_type
)
SELECT step_no, event_type, users,
       ROUND(100.0 * users / LAG(users) OVER (ORDER BY step_no), 1) AS pct_of_previous
FROM counts
ORDER BY step_no;`,
  },
  {
    id: 'coh/p-ordered-within-30-days',
    title: 'Second order within 30 days',
    level: 'hard',
    prompt: 'For users whose first non-cancelled order exists, return `name`, `first_order` and `second_order` (dates of their first two non-cancelled orders; NULL if there is no second) and `within_30_days` (true when the second came less than 30 days after the first, otherwise false). Order by name.',
    sql: `WITH ranked AS (
  SELECT user_id, created_at::date AS day,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) AS n
  FROM orders WHERE status <> 'cancelled'
), pivoted AS (
  SELECT user_id,
         MAX(day) FILTER (WHERE n = 1) AS first_order,
         MAX(day) FILTER (WHERE n = 2) AS second_order
  FROM ranked GROUP BY user_id
)
SELECT u.name, p.first_order, p.second_order,
       COALESCE(p.second_order - p.first_order < 30, false) AS within_30_days
FROM pivoted p JOIN users u ON u.id = p.user_id
ORDER BY u.name;`,
  },
] satisfies SqlItem[];
