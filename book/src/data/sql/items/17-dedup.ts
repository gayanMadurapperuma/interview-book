import type { SqlItem } from '../types';

export default [
  {
    id: 'dedup/find',
    title: 'Find duplicates: group by the natural key',
    sql: `SELECT user_id, event_type, occurred_at, properties,
       COUNT(*) AS copies, array_agg(id ORDER BY id) AS ids
FROM events
GROUP BY user_id, event_type, occurred_at, properties
HAVING COUNT(*) > 1;`,
  },
  {
    id: 'dedup/keep-one',
    title: 'Keep one row per key with ROW_NUMBER',
    sql: `WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (
           PARTITION BY user_id, event_type, occurred_at, properties
           ORDER BY id) AS rn
  FROM events
)
SELECT COUNT(*) AS all_events, COUNT(*) FILTER (WHERE rn = 1) AS unique_events
FROM ranked;`,
  },
  {
    id: 'dedup/latest-per-key',
    title: 'Latest row per key: the latest payment attempt for each order',
    sql: `SELECT DISTINCT ON (order_id) order_id, id AS payment_id, status, paid_at
FROM payments
WHERE order_id IN (8, 9, 13)
ORDER BY order_id, paid_at DESC, id DESC;`,
  },
  {
    id: 'dedup/delete',
    title: 'Delete the duplicates, keeping the lowest id',
    sql: `DELETE FROM events e
USING events keep
WHERE keep.user_id     = e.user_id
  AND keep.event_type  = e.event_type
  AND keep.occurred_at = e.occurred_at
  AND keep.properties  = e.properties
  AND keep.id < e.id
RETURNING e.id, e.event_type;`,
  },
  {
    id: 'dedup/p-duplicate-emails',
    title: 'Duplicate emails, ignoring case',
    level: 'easy',
    classic: 'LeetCode 182',
    prompt: 'Return every email address (lower-cased, as `email`) used by more than one user, with the number of users (`users`).',
    sql: `SELECT lower(email) AS email, COUNT(*) AS users
FROM users
WHERE email IS NOT NULL
GROUP BY lower(email)
HAVING COUNT(*) > 1;`,
  },
  {
    id: 'dedup/p-final-payment-status',
    title: 'Final payment status per order',
    level: 'medium',
    prompt: 'For every order with at least one payment, return `order_id` and the status of its most recent payment attempt (`final_status`). Then return only orders whose final status is not `succeeded`. Order by order_id.',
    sql: `WITH latest AS (
  SELECT DISTINCT ON (order_id) order_id, status
  FROM payments
  ORDER BY order_id, paid_at DESC, id DESC
)
SELECT order_id, status AS final_status
FROM latest
WHERE status <> 'succeeded'
ORDER BY order_id;`,
  },
  {
    id: 'dedup/p-user-device-latest',
    title: 'Each user\'s most recent login device',
    level: 'medium',
    prompt: 'For every user with a login, return `user_id`, the device of their most recent login (`device`) and when it happened (`last_login`). Order by user_id.',
    sql: `SELECT user_id, device, last_login
FROM (
  SELECT user_id, properties ->> 'device' AS device, occurred_at AS last_login,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY occurred_at DESC, id DESC) AS rn
  FROM events
  WHERE event_type = 'login'
) t
WHERE rn = 1
ORDER BY user_id;`,
  },
] satisfies SqlItem[];
