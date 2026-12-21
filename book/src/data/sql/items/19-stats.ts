import type { SqlItem } from '../types';

export default [
  {
    id: 'stat/median',
    title: 'Median: percentile_cont versus percentile_disc',
    sql: `WITH totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM order_items GROUP BY order_id
)
SELECT COUNT(*)                                                     AS orders,
       ROUND(AVG(total), 2)                                         AS mean,
       percentile_cont(0.5) WITHIN GROUP (ORDER BY total)           AS median_cont,
       percentile_disc(0.5) WITHIN GROUP (ORDER BY total)           AS median_disc,
       percentile_cont(0.9) WITHIN GROUP (ORDER BY total)           AS p90
FROM totals;`,
  },
  {
    id: 'stat/mode-and-spread',
    title: 'Mode, standard deviation and range',
    sql: `SELECT mode() WITHIN GROUP (ORDER BY quantity) AS most_common_quantity,
       MIN(unit_price) AS min_price,
       MAX(unit_price) AS max_price,
       ROUND(stddev_samp(unit_price), 2) AS stddev_price
FROM order_items;`,
  },
  {
    id: 'stat/z-score',
    title: 'Flag outliers with a z-score',
    sql: `WITH totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM order_items GROUP BY order_id
), scored AS (
  SELECT order_id, total,
         (total - AVG(total) OVER ()) / stddev_samp(total) OVER () AS z
  FROM totals
)
SELECT order_id, total, ROUND(z, 2) AS z
FROM scored
WHERE abs(z) > 1.5
ORDER BY z DESC;`,
  },
  {
    id: 'stat/p-median-by-dept',
    title: 'Median salary per department',
    level: 'easy',
    prompt: 'Return each `department` and its median known salary (`median_salary`, using the continuous median). Order by department.',
    sql: `SELECT department,
       percentile_cont(0.5) WITHIN GROUP (ORDER BY salary) AS median_salary
FROM employees
WHERE salary IS NOT NULL
GROUP BY department
ORDER BY department;`,
  },
  {
    id: 'stat/p-median-by-hand',
    title: 'Median without a percentile function',
    level: 'hard',
    classic: 'LeetCode 569',
    prompt: 'Some engines lack percentile functions. Compute the median order total (orders with items) using only window functions: return one column `median_total`.',
    hint: 'Number the totals in order and count them. The median is the average of the middle one (odd count) or the middle two (even count): rows where `rn` is between `cnt / 2.0` and `cnt / 2.0 + 1`.',
    sql: `WITH totals AS (
  SELECT SUM(quantity * unit_price) AS total
  FROM order_items GROUP BY order_id
), numbered AS (
  SELECT total,
         ROW_NUMBER() OVER (ORDER BY total) AS rn,
         COUNT(*) OVER ()                    AS cnt
  FROM totals
)
SELECT AVG(total) AS median_total
FROM numbered
WHERE rn BETWEEN cnt / 2.0 AND cnt / 2.0 + 1;`,
  },
  {
    id: 'stat/p-histogram',
    title: 'Histogram of order totals',
    level: 'medium',
    prompt: 'Bucket order totals (orders with items) into 100-wide bins: `bucket_from` (0, 100, 200, …) and `orders` in each. Include only non-empty bins, lowest first.',
    sql: `WITH totals AS (
  SELECT SUM(quantity * unit_price) AS total
  FROM order_items GROUP BY order_id
)
SELECT (floor(total / 100) * 100)::int AS bucket_from, COUNT(*) AS orders
FROM totals
GROUP BY 1
ORDER BY 1;`,
  },
] satisfies SqlItem[];
