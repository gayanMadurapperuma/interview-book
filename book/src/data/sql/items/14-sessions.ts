import type { SqlItem } from '../types';

export default [
  {
    id: 'sess/flag',
    title: 'Step 1 — flag an event that starts a new session',
    sql: `SELECT user_id, id, occurred_at, event_type,
       CASE
         WHEN LAG(occurred_at) OVER w IS NULL                         THEN 1
         WHEN occurred_at - LAG(occurred_at) OVER w > interval '30 minutes' THEN 1
         ELSE 0
       END AS new_session
FROM events
WHERE event_type <> 'login' AND user_id IN (1, 7)
WINDOW w AS (PARTITION BY user_id ORDER BY occurred_at, id)
ORDER BY user_id, occurred_at, id;`,
  },
  {
    id: 'sess/ids',
    title: 'Step 2 — a running sum of the flags numbers the sessions',
    sql: `WITH flagged AS (
  SELECT user_id, id, occurred_at, event_type,
         CASE WHEN occurred_at - LAG(occurred_at) OVER w <= interval '30 minutes' THEN 0 ELSE 1 END AS new_session
  FROM events
  WHERE event_type <> 'login'
  WINDOW w AS (PARTITION BY user_id ORDER BY occurred_at, id)
)
SELECT user_id, id, occurred_at, event_type,
       SUM(new_session) OVER (PARTITION BY user_id ORDER BY occurred_at, id) AS session_no
FROM flagged
WHERE user_id IN (1, 7)
ORDER BY user_id, occurred_at, id;`,
  },
  {
    id: 'sess/summary',
    title: 'Step 3 — one row per session',
    sql: `WITH flagged AS (
  SELECT user_id, occurred_at, event_type,
         CASE WHEN occurred_at - LAG(occurred_at) OVER w <= interval '30 minutes' THEN 0 ELSE 1 END AS new_session
  FROM events
  WHERE event_type <> 'login'
  WINDOW w AS (PARTITION BY user_id ORDER BY occurred_at, id)
), sessions AS (
  SELECT *, SUM(new_session) OVER (PARTITION BY user_id ORDER BY occurred_at) AS session_no
  FROM flagged
)
SELECT user_id, session_no,
       MIN(occurred_at) AS started_at,
       COUNT(*)         AS events,
       EXTRACT(EPOCH FROM MAX(occurred_at) - MIN(occurred_at))::int / 60 AS minutes,
       bool_or(event_type = 'purchase') AS purchased
FROM sessions
GROUP BY user_id, session_no
ORDER BY user_id, session_no;`,
  },
  {
    id: 'sess/p-sessions-per-user',
    title: 'Sessions per user',
    level: 'medium',
    prompt: 'Treating non-login events more than 30 minutes apart as separate sessions, return `user_id` and the number of sessions (`sessions`) for every user with events other than logins. Order by user_id.',
    sql: `WITH flagged AS (
  SELECT user_id,
         CASE WHEN occurred_at - LAG(occurred_at) OVER (PARTITION BY user_id ORDER BY occurred_at, id)
                   <= interval '30 minutes' THEN 0 ELSE 1 END AS new_session
  FROM events
  WHERE event_type <> 'login'
)
SELECT user_id, SUM(new_session) AS sessions
FROM flagged
GROUP BY user_id
ORDER BY user_id;`,
  },
  {
    id: 'sess/p-conversion',
    title: 'Session conversion rate',
    level: 'hard',
    prompt: 'Using the same 30-minute rule, return the total number of sessions (`sessions`), the number containing a purchase (`converted`) and `conversion_pct` rounded to 1 decimal.',
    sql: `WITH flagged AS (
  SELECT user_id, occurred_at, id, event_type,
         CASE WHEN occurred_at - LAG(occurred_at) OVER (PARTITION BY user_id ORDER BY occurred_at, id)
                   <= interval '30 minutes' THEN 0 ELSE 1 END AS new_session
  FROM events
  WHERE event_type <> 'login'
), numbered AS (
  SELECT *, SUM(new_session) OVER (PARTITION BY user_id ORDER BY occurred_at, id) AS session_no
  FROM flagged
), per_session AS (
  SELECT user_id, session_no, bool_or(event_type = 'purchase') AS purchased
  FROM numbered
  GROUP BY user_id, session_no
)
SELECT COUNT(*) AS sessions,
       COUNT(*) FILTER (WHERE purchased) AS converted,
       ROUND(100.0 * COUNT(*) FILTER (WHERE purchased) / COUNT(*), 1) AS conversion_pct
FROM per_session;`,
  },
] satisfies SqlItem[];
