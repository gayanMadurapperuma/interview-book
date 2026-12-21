import type { SqlItem } from '../types';

export default [
  {
    id: 'write/insert-returning',
    title: 'INSERT … RETURNING: get generated values back in one round trip',
    sql: `INSERT INTO products (id, name, category, price, launched_on)
VALUES (11, 'Docking Station', 'accessories', 149.00, CURRENT_DATE)
RETURNING id, name, price;`,
  },
  {
    id: 'write/upsert',
    title: 'Upsert: INSERT … ON CONFLICT DO UPDATE',
    sql: `INSERT INTO products (id, name, category, price, launched_on)
VALUES (10, 'Desk Lamp', 'lighting', 29.00, '2025-02-01'),
       (12, 'Monitor Arm', 'accessories', 79.00, '2025-05-01')
ON CONFLICT (id) DO UPDATE
  SET price = EXCLUDED.price          -- EXCLUDED is the row we tried to insert
RETURNING id, name, price, (xmax <> 0) AS was_update;`,
  },
  {
    id: 'write/update-from',
    title: 'UPDATE … FROM: update using another table',
    sql: `UPDATE orders o
SET status = 'delivered'
FROM payments p
WHERE p.order_id = o.id
  AND p.status = 'succeeded'
  AND o.status = 'shipped'
RETURNING o.id, o.status;`,
  },
  {
    id: 'write/insert-select',
    title: 'A data-modifying CTE: delete rows and report on them in one statement',
    sql: `WITH archived AS (
  DELETE FROM events
  WHERE occurred_at < '2025-01-05'
  RETURNING id, user_id, event_type
)
SELECT event_type, COUNT(*) AS deleted
FROM archived
GROUP BY event_type;`,
  },
  {
    id: 'write/p-raise',
    title: 'A raise, showing before and after',
    level: 'medium',
    prompt: 'Give every Engineering employee hired before 2021 a 5% raise (rounded to whole currency units). Return `name`, `old_salary` and `new_salary` for the rows changed, ordered by name.',
    hint: 'In one statement: join the table to a copy of itself in `FROM` to read the old value in `RETURNING`. (Postgres 18 adds `RETURNING old.salary, new.salary`.)',
    sql: `WITH changed AS (
  UPDATE employees e
  SET salary = ROUND(e.salary * 1.05)
  FROM employees before
  WHERE before.id = e.id
    AND e.department = 'Engineering'
    AND e.hired_on < '2021-01-01'
  RETURNING e.name, before.salary AS old_salary, e.salary AS new_salary
)
SELECT * FROM changed ORDER BY name;`,
  },
  {
    id: 'write/p-upsert-counter',
    title: 'Idempotent insert',
    level: 'easy',
    prompt: 'Insert an event with id 30 (which already exists) and an event with id 99 for user 9, type `login`, at `2025-03-16 09:00`, properties `{"device": "web"}`, so the existing row is left untouched and no error is raised. Return the ids actually inserted.',
    sql: `INSERT INTO events (id, user_id, event_type, occurred_at, properties)
VALUES (30, 1, 'page_view', '2025-01-03 09:50', '{}'),
       (99, 9, 'login', '2025-03-16 09:00', '{"device": "web"}')
ON CONFLICT (id) DO NOTHING
RETURNING id;`,
  },
  {
    id: 'write/p-cancel-unpaid',
    title: 'Cancel stale unpaid orders',
    level: 'medium',
    prompt: 'Set the status to `cancelled` for every `placed` order with no succeeded payment that was created before 2025-04-10. Return the `id` and new `status` of the changed orders, ordered by id.',
    sql: `WITH changed AS (
  UPDATE orders o
  SET status = 'cancelled'
  WHERE o.status = 'placed'
    AND o.created_at < '2025-04-10'
    AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_id = o.id AND p.status = 'succeeded')
  RETURNING o.id, o.status
)
SELECT * FROM changed ORDER BY id;`,
  },
] satisfies SqlItem[];
