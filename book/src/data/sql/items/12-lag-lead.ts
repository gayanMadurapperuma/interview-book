import type { SqlItem } from '../types';

export default [
  {
    id: 'lag/days-between-orders',
    title: 'Days since the same customer\'s previous order',
    sql: `SELECT user_id, id AS order_id, created_at::date AS day,
       LAG(created_at::date) OVER w                    AS previous_day,
       created_at::date - LAG(created_at::date) OVER w AS days_since
FROM orders
WHERE user_id IN (1, 6)
WINDOW w AS (PARTITION BY user_id ORDER BY created_at)
ORDER BY user_id, created_at;`,
  },
  {
    id: 'lag/month-over-month',
    title: 'Month-over-month growth',
    sql: `WITH monthly AS (
  SELECT date_trunc('month', o.created_at)::date AS month, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY 1
)
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month) AS previous,
       ROUND(100 * (revenue - LAG(revenue) OVER (ORDER BY month))
                 / LAG(revenue) OVER (ORDER BY month), 1) AS growth_pct
FROM monthly
ORDER BY month;`,
  },
  {
    id: 'lag/first-value',
    title: 'FIRST_VALUE: compare every order with the customer\'s first',
    sql: `SELECT user_id, id AS order_id, created_at::date AS day,
       FIRST_VALUE(created_at::date) OVER (PARTITION BY user_id ORDER BY created_at) AS first_day,
       created_at::date
         - FIRST_VALUE(created_at::date) OVER (PARTITION BY user_id ORDER BY created_at) AS days_since_first
FROM orders
WHERE user_id IN (2, 4)
ORDER BY user_id, created_at;`,
  },
  {
    id: 'lag/p-longest-gap',
    title: 'Longest gap between a customer\'s orders',
    level: 'medium',
    prompt: 'For each user with at least two orders, return `name` and the longest gap between two consecutive orders in whole days (`longest_gap_days`, by calendar date). Order by the gap descending, then name.',
    sql: `WITH gaps AS (
  SELECT user_id,
         created_at::date - LAG(created_at::date) OVER (PARTITION BY user_id ORDER BY created_at) AS gap
  FROM orders
)
SELECT u.name, MAX(g.gap) AS longest_gap_days
FROM gaps g JOIN users u ON u.id = g.user_id
WHERE g.gap IS NOT NULL
GROUP BY u.id, u.name
ORDER BY longest_gap_days DESC, u.name;`,
  },
  {
    id: 'lag/p-more-logins-than-yesterday',
    title: 'More logins than the previous calendar day',
    level: 'medium',
    classic: 'like LeetCode 197',
    prompt: 'Using login events in January 2025, return each `day` that had more logins (`logins`) than the calendar day immediately before it, with that day\'s count as `previous_logins`. A day after a day with no logins does not count. Order by day.',
    hint: 'LAG gives the previous row, which is not always the previous day. Join each day to day − 1 instead, or check the gap.',
    note: 'With LAG over the daily rows, 20 January (the first day after a week with no logins) would be compared with 13 January. On this data the answer happens not to change; on real data it would. Joining on `day - 1` states the rule exactly.',
    sql: `WITH daily AS (
  SELECT occurred_at::date AS day, COUNT(*) AS logins
  FROM events
  WHERE event_type = 'login' AND occurred_at >= '2025-01-01' AND occurred_at < '2025-02-01'
  GROUP BY 1
)
SELECT t.day, t.logins, y.logins AS previous_logins
FROM daily t
JOIN daily y ON y.day = t.day - 1
WHERE t.logins > y.logins
ORDER BY t.day;`,
  },
  {
    id: 'lag/p-time-to-next',
    title: 'What happened after adding to cart?',
    level: 'medium',
    prompt: 'For every `add_to_cart` event, return `user_id`, the event `id`, the type of that user\'s next event (`next_event`, NULL if none) and the minutes until it (`minutes_to_next`, as a whole number). Order by event id.',
    hint: 'Compute LEAD over all of the user\'s events first, then filter to add_to_cart — filtering first would hide the next event.',
    sql: `WITH seq AS (
  SELECT id, user_id, event_type,
         LEAD(event_type)  OVER w AS next_event,
         LEAD(occurred_at) OVER w AS next_at,
         occurred_at
  FROM events
  WINDOW w AS (PARTITION BY user_id ORDER BY occurred_at, id)
)
SELECT user_id, id, next_event,
       (EXTRACT(EPOCH FROM next_at - occurred_at) / 60)::int AS minutes_to_next
FROM seq
WHERE event_type = 'add_to_cart'
ORDER BY id;`,
  },
] satisfies SqlItem[];
