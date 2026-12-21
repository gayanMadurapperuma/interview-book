/** A query in the SQL Practice volume: a worked example or a practice problem. */
export interface SqlItem {
  /** Unique id, "<chapter>/<name>", used by <SqlExample id> and <SqlProblem id>. */
  id: string;
  title: string;
  /** Practice problems: the question, in plain words (`code` allowed). */
  prompt?: string;
  level?: 'easy' | 'medium' | 'hard';
  /** The worked query or the model solution. */
  sql: string;
  hint?: string;
  /** Short note shown under the solution: why it works or the trap it avoids. */
  note?: string;
  /** Whether row order is part of the answer. Defaults to: the outer query has ORDER BY. */
  ordered?: boolean;
  /** Where the question is a well-known one (e.g. "LeetCode 176"). */
  classic?: string;
}

export interface Expected { columns: string[]; rows: (string | null)[][] }
