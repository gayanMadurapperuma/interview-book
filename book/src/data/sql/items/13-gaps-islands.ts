import type { SqlItem } from '../types';

export default [
  {
    id: 'gi/the-trick',
    title: 'The trick: date minus row number is constant within a streak',
    sql: `WITH days AS (
  SELECT DISTINCT user_id, occurred_at::date AS day
  FROM events
  WHERE event_type = 'login' AND user_id = 1
)
SELECT day,
       ROW_NUMBER() OVER (ORDER BY day)       AS rn,
       day - ROW_NUMBER() OVER (ORDER BY day)::int AS island
FROM days
ORDER BY day;`,
  },
  {
    id: 'gi/streaks',
    title: 'Every login streak, per user',
    sql: `WITH days AS (
  SELECT DISTINCT user_id, occurred_at::date AS day
  FROM events WHERE event_type = 'login'
), tagged AS (
  SELECT user_id, day,
         day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int AS island
  FROM days
)
SELECT user_id, MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS days
FROM tagged
GROUP BY user_id, island
ORDER BY user_id, streak_start;`,
  },
  {
    id: 'gi/missing-ids',
    title: 'Gaps: which event ids are missing?',
    sql: `SELECT id + 1 AS gap_start, next_id - 1 AS gap_end
FROM (
  SELECT id, LEAD(id) OVER (ORDER BY id) AS next_id
  FROM events
) t
WHERE next_id > id + 1
ORDER BY gap_start;`,
  },
  {
    id: 'gi/p-longest-streak',
    title: 'Longest login streak',
    level: 'medium',
    prompt: 'For each user with a login streak of at least three consecutive days, return `name` and their longest streak in days (`longest_streak`). Order by longest_streak descending, then name.',
    hint: 'Deduplicate to one row per user per day before numbering rows — two logins on one day would break the trick.',
    sql: `WITH days AS (
  SELECT DISTINCT user_id, occurred_at::date AS day
  FROM events WHERE event_type = 'login'
), islands AS (
  SELECT user_id, COUNT(*) AS len
  FROM (
    SELECT user_id, day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int AS island
    FROM days
  ) t
  GROUP BY user_id, island
)
SELECT u.name, MAX(i.len) AS longest_streak
FROM islands i JOIN users u ON u.id = i.user_id
GROUP BY u.id, u.name
HAVING MAX(i.len) >= 3
ORDER BY longest_streak DESC, u.name;`,
  },
  {
    id: 'gi/p-status-runs',
    title: 'Runs of the same status',
    level: 'hard',
    classic: 'like LeetCode 180',
    prompt: 'Taking orders in id order, find runs of at least three consecutive orders with the same status. Return `status`, `first_id`, `last_id` and the run length (`orders`). Order by first_id.',
    hint: 'Two row numbers: one over all orders, one per status. Their difference is constant within a run.',
    sql: `WITH numbered AS (
  SELECT id, status,
         ROW_NUMBER() OVER (ORDER BY id)
       - ROW_NUMBER() OVER (PARTITION BY status ORDER BY id) AS grp
  FROM orders
)
SELECT status, MIN(id) AS first_id, MAX(id) AS last_id, COUNT(*) AS orders
FROM numbered
GROUP BY status, grp
HAVING COUNT(*) >= 3
ORDER BY first_id;`,
  },
  {
    id: 'gi/p-active-ranges',
    title: 'Collapse each user\'s login days into ranges',
    level: 'medium',
    prompt: 'For Ben (user 2) and Chen (user 3), list their login days as ranges: `user_id`, `from_day`, `to_day`. Order by user_id, from_day.',
    sql: `WITH days AS (
  SELECT DISTINCT user_id, occurred_at::date AS day
  FROM events WHERE event_type = 'login' AND user_id IN (2, 3)
)
SELECT user_id, MIN(day) AS from_day, MAX(day) AS to_day
FROM (
  SELECT user_id, day, day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int AS island
  FROM days
) t
GROUP BY user_id, island
ORDER BY user_id, from_day;`,
  },
] satisfies SqlItem[];
