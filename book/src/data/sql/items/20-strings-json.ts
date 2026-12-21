import type { SqlItem } from '../types';

export default [
  {
    id: 'str/functions',
    title: 'Everyday string functions',
    sql: `SELECT name,
       lower(email)                        AS email_lower,
       split_part(email, '@', 1)           AS local_part,
       upper(left(name, 1))                AS initial,
       concat_ws(' · ', name, country)     AS label,       -- skips NULLs
       name || ' (' || country || ')'      AS concatenated  -- NULL if country is NULL
FROM users
WHERE id IN (1, 3, 4)
ORDER BY id;`,
  },
  {
    id: 'json/extract',
    title: 'Reading JSONB: -> returns JSON, ->> returns text',
    sql: `SELECT e.id, e.event_type,
       e.properties -> 'product_id'          AS as_json,
       (e.properties ->> 'product_id')::int  AS as_int,
       p.name                                AS product
FROM events e
LEFT JOIN products p ON p.id = (e.properties ->> 'product_id')::int
WHERE e.user_id = 2 AND e.event_type <> 'login'
ORDER BY e.id;`,
  },
  {
    id: 'json/containment',
    title: 'Containment with @> (indexable with GIN)',
    sql: `SELECT user_id, COUNT(*) AS ios_logins
FROM events
WHERE properties @> '{"device": "ios"}'
GROUP BY user_id
ORDER BY user_id;`,
  },
  {
    id: 'arr/agg-unnest',
    title: 'Arrays: aggregate, test membership, and unnest back to rows',
    sql: `WITH baskets AS (
  SELECT order_id, array_agg(product_id ORDER BY product_id) AS products
  FROM order_items GROUP BY order_id
)
SELECT order_id, products,
       cardinality(products) AS n,
       5 = ANY (products)    AS has_laptop_stand
FROM baskets
WHERE cardinality(products) > 1
ORDER BY order_id;`,
  },
  {
    id: 'str/p-labels',
    title: 'Customer labels that survive missing data',
    level: 'easy',
    prompt: 'For users 1 to 5, return `label` formatted as `Name <email>` — but when the email is missing, just the name. Order by user id.',
    hint: 'Concatenating NULL with `||` gives NULL. `COALESCE` or `concat_ws` / `format` help.',
    sql: `SELECT CASE WHEN email IS NULL THEN name ELSE format('%s <%s>', name, email) END AS label
FROM users
WHERE id BETWEEN 1 AND 5
ORDER BY id;`,
  },
  {
    id: 'json/p-viewed-not-bought',
    title: 'Viewed but never bought',
    level: 'medium',
    prompt: 'Using `page_view` events with a `product_id` property, return each `user_id` and product `name` the user viewed but has never ordered (in any order, any status). Order by user_id, then name.',
    sql: `SELECT DISTINCT e.user_id, p.name
FROM events e
JOIN products p ON p.id = (e.properties ->> 'product_id')::int
WHERE e.event_type = 'page_view'
  AND NOT EXISTS (
    SELECT 1 FROM orders o JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = e.user_id AND oi.product_id = p.id
  )
ORDER BY e.user_id, p.name;`,
  },
  {
    id: 'arr/p-devices-per-user',
    title: 'Devices each user logs in from',
    level: 'easy',
    prompt: 'For each user with logins, return `user_id` and a sorted array of the distinct devices they used (`devices`). Order by user_id.',
    sql: `SELECT user_id, array_agg(DISTINCT properties ->> 'device' ORDER BY properties ->> 'device') AS devices
FROM events
WHERE event_type = 'login'
GROUP BY user_id
ORDER BY user_id;`,
  },
] satisfies SqlItem[];
