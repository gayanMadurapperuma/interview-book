import type { SqlItem } from '../types';

export default [
  {
    id: 'range/half-open',
    title: 'BETWEEN on timestamps silently drops the last day',
    sql: `SELECT COUNT(*) FILTER (WHERE created_at BETWEEN '2025-03-01' AND '2025-03-28')       AS between_inclusive,
       COUNT(*) FILTER (WHERE created_at >= '2025-03-01' AND created_at < '2025-03-29') AS half_open
FROM orders;`,
  },
  {
    id: 'range/fill-gaps',
    title: 'Every day in the range, including days with no orders',
    sql: `SELECT d::date AS day, COUNT(o.id) AS orders
FROM generate_series('2025-03-01'::date, '2025-03-10'::date, interval '1 day') AS d
LEFT JOIN orders o
  ON o.created_at >= d AND o.created_at < d + interval '1 day'
GROUP BY d
ORDER BY d;`,
  },
  {
    id: 'range/active-on-date',
    title: 'Which subscriptions were active on a given day?',
    sql: `SELECT s.id, u.name, s.plan, s.started_on, s.ended_on
FROM subscriptions s
JOIN users u ON u.id = s.user_id
WHERE s.started_on <= DATE '2025-03-15'
  AND (s.ended_on IS NULL OR s.ended_on > DATE '2025-03-15')   -- ended_on is exclusive
ORDER BY s.id;`,
  },
  {
    id: 'range/overlap',
    title: 'Overlapping bookings: start A before end B, and start B before end A',
    sql: `SELECT a.room, a.id AS booking_a, b.id AS booking_b,
       GREATEST(a.starts_at, b.starts_at)::time AS overlap_from,
       LEAST(a.ends_at, b.ends_at)::time        AS overlap_to
FROM bookings a
JOIN bookings b
  ON b.room = a.room
 AND b.id > a.id
 AND a.starts_at < b.ends_at
 AND b.starts_at < a.ends_at
ORDER BY a.room, a.id;`,
  },
  {
    id: 'range/range-types',
    title: 'The same with Postgres range types and the && operator',
    sql: `SELECT a.id AS booking_a, b.id AS booking_b,
       tstzrange(a.starts_at, a.ends_at) * tstzrange(b.starts_at, b.ends_at) AS overlap
FROM bookings a
JOIN bookings b
  ON b.room = a.room AND b.id > a.id
 AND tstzrange(a.starts_at, a.ends_at) && tstzrange(b.starts_at, b.ends_at)
ORDER BY a.id;`,
  },
  {
    id: 'range/p-active-per-month',
    title: 'Active subscriptions at the start of each month',
    level: 'medium',
    prompt: 'For the first day of each month from January to May 2025, return `month` and the number of subscriptions active on that day (`active`). A subscription is active from `started_on` (inclusive) to `ended_on` (exclusive, NULL = still active). Include months with zero.',
    sql: `SELECT m::date AS month, COUNT(s.id) AS active
FROM generate_series('2025-01-01'::date, '2025-05-01'::date, interval '1 month') AS m
LEFT JOIN subscriptions s
  ON s.started_on <= m AND (s.ended_on IS NULL OR s.ended_on > m)
GROUP BY m
ORDER BY m;`,
  },
  {
    id: 'range/p-overlapping-subscriptions',
    title: 'Users with overlapping subscriptions',
    level: 'medium',
    prompt: 'Find pairs of subscriptions belonging to the same user whose periods overlap (end dates are exclusive; NULL means still active). Return `user_id`, `sub_a` and `sub_b` (smaller id first).',
    hint: 'Treat a NULL end as infinity: `COALESCE(ended_on, \'infinity\')`, or use `daterange(started_on, ended_on)` where a NULL bound is unbounded.',
    note: 'Fay\'s periods 4 and 5 touch (one ends on 14 March as the next begins) but don\'t overlap, because end dates are exclusive.',
    sql: `SELECT a.user_id, a.id AS sub_a, b.id AS sub_b
FROM subscriptions a
JOIN subscriptions b
  ON b.user_id = a.user_id AND b.id > a.id
 AND daterange(a.started_on, a.ended_on) && daterange(b.started_on, b.ended_on);`,
  },
  {
    id: 'range/p-mrr',
    title: 'Monthly recurring revenue',
    level: 'medium',
    prompt: 'Monthly recurring revenue (MRR) on a date is the sum of `monthly_price` of subscriptions active that day. Return `month` (the first of each month, January to May 2025) and `mrr` (0 when nothing is active).',
    sql: `SELECT m::date AS month, COALESCE(SUM(s.monthly_price), 0) AS mrr
FROM generate_series('2025-01-01'::date, '2025-05-01'::date, interval '1 month') AS m
LEFT JOIN subscriptions s
  ON s.started_on <= m AND (s.ended_on IS NULL OR s.ended_on > m)
GROUP BY m
ORDER BY m;`,
  },
] satisfies SqlItem[];
