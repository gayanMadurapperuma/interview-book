import type { SqlItem } from '../types';

export default [
  {
    id: 'rec/counting',
    title: 'The shape of a recursive CTE: anchor, then repeat until empty',
    sql: `WITH RECURSIVE n(i) AS (
  SELECT 1                       -- anchor: the starting rows
  UNION ALL
  SELECT i + 1 FROM n WHERE i < 5 -- recursive step: uses the previous iteration's rows
)
SELECT i FROM n;`,
  },
  {
    id: 'rec/org-down',
    title: 'Everyone under Noah, with their depth and path',
    sql: `WITH RECURSIVE tree AS (
  SELECT id, name, manager_id, 0 AS depth, name::text AS path
  FROM employees
  WHERE name = 'Noah'
  UNION ALL
  SELECT e.id, e.name, e.manager_id, t.depth + 1, t.path || ' > ' || e.name
  FROM employees e
  JOIN tree t ON e.manager_id = t.id
)
SELECT name, depth, path
FROM tree
ORDER BY path;`,
  },
  {
    id: 'rec/chain-up',
    title: 'The management chain above Victor',
    sql: `WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS level
  FROM employees WHERE name = 'Victor'
  UNION ALL
  SELECT m.id, m.name, m.manager_id, c.level + 1
  FROM employees m
  JOIN chain c ON m.id = c.manager_id
)
SELECT level, name FROM chain ORDER BY level;`,
  },
  {
    id: 'rec/cycle-guard',
    title: 'Guarding against cycles with the CYCLE clause (Postgres 14+)',
    sql: `WITH RECURSIVE refs AS (
  SELECT id, name, referred_by, 1 AS generation
  FROM users WHERE referred_by IS NULL AND id = 1
  UNION ALL
  SELECT u.id, u.name, u.referred_by, r.generation + 1
  FROM users u JOIN refs r ON u.referred_by = r.id
) CYCLE id SET is_cycle USING visited
SELECT name, generation FROM refs WHERE NOT is_cycle
ORDER BY generation, name;`,
  },
  {
    id: 'rec/p-headcount',
    title: 'Total reports per manager',
    level: 'hard',
    prompt: 'For every employee who manages someone, return `manager` and the number of people below them at any depth (`reports`). Order by reports descending, then manager.',
    hint: 'Start the recursion from every employee as a root (carry the root id along), walk down, then count rows per root minus the root itself.',
    sql: `WITH RECURSIVE below AS (
  SELECT id AS root_id, id
  FROM employees
  UNION ALL
  SELECT b.root_id, e.id
  FROM employees e
  JOIN below b ON e.manager_id = b.id
)
SELECT m.name AS manager, COUNT(*) - 1 AS reports
FROM below b JOIN employees m ON m.id = b.root_id
GROUP BY m.id, m.name
HAVING COUNT(*) > 1
ORDER BY reports DESC, manager;`,
  },
  {
    id: 'rec/p-org-path',
    title: 'Full reporting path for every employee',
    level: 'medium',
    prompt: 'Return each employee\'s `name` and `path` from the top of the organisation, like `Maya > Noah > Priya`. Order by path.',
    sql: `WITH RECURSIVE tree AS (
  SELECT id, name, name::text AS path
  FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, t.path || ' > ' || e.name
  FROM employees e JOIN tree t ON e.manager_id = t.id
)
SELECT name, path FROM tree ORDER BY path;`,
  },
  {
    id: 'rec/p-team-cost',
    title: 'Salary cost of each direct report\'s whole team',
    level: 'hard',
    prompt: 'For each of Maya\'s direct reports, return `leader` and the total known salary of the leader plus everyone below them (`team_cost`). Order by team_cost descending.',
    sql: `WITH RECURSIVE team AS (
  SELECT id AS leader_id, id, salary
  FROM employees
  WHERE manager_id = (SELECT id FROM employees WHERE name = 'Maya')
  UNION ALL
  SELECT t.leader_id, e.id, e.salary
  FROM employees e JOIN team t ON e.manager_id = t.id
)
SELECT l.name AS leader, SUM(t.salary) AS team_cost
FROM team t JOIN employees l ON l.id = t.leader_id
GROUP BY l.id, l.name
ORDER BY team_cost DESC;`,
  },
] satisfies SqlItem[];
