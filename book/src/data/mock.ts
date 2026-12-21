/**
 * Mock interview rounds for the practice timer: the phases of each round with time boxes,
 * a self-review rubric, and prompts linked to the chapters that teach them.
 * System design prompts come from the question bank (src/data/sd-questions.ts).
 */

export type RoundKey = 'sd' | 'lld' | 'coding' | 'sql' | 'beh';

export interface Phase { name: string; minutes: number; tip: string }
export interface Prompt { q: string; link: string }
export interface Round {
  key: RoundKey;
  name: string;
  blurb: string;
  phases: Phase[];
  rubric: string[];
  prompts?: Prompt[];        // omitted for system design (uses the question bank)
}

export const ROUNDS: Round[] = [
  {
    key: 'sd',
    name: 'System design',
    blurb: '45 minutes: requirements to deep dives, driven by you.',
    phases: [
      { name: 'Clarify requirements', minutes: 5, tip: 'Functional, non-functional, scale, what is out of scope. Write them down.' },
      { name: 'Estimates', minutes: 4, tip: 'QPS, storage, bandwidth — only the numbers that change the design.' },
      { name: 'API and data model', minutes: 6, tip: 'Core endpoints or events, main entities and their keys.' },
      { name: 'High-level design', minutes: 10, tip: 'Boxes and arrows for the main flows. Walk one request end to end.' },
      { name: 'Deep dives', minutes: 15, tip: 'Pick the two hardest parts: consistency, hot spots, failure modes. Discuss trade-offs.' },
      { name: 'Wrap-up', minutes: 5, tip: 'Bottlenecks, monitoring, what you would do next with more time.' },
    ],
    rubric: [
      'Asked clarifying questions and wrote down requirements before designing',
      'Used estimates to justify at least one design decision',
      'Defined the API and data model, including keys and access patterns',
      'Walked a request end to end through the high-level design',
      'Went deep on the hardest problem, with explicit trade-offs',
      'Covered failure modes, scaling limits and observability',
      'Kept time and drove the conversation',
    ],
  },
  {
    key: 'lld',
    name: 'Low-level design',
    blurb: '45 minutes: model the domain, design classes, code the core.',
    phases: [
      { name: 'Requirements and use cases', minutes: 5, tip: 'Actors, core use cases, constraints. Agree on scope.' },
      { name: 'Entities and relationships', minutes: 8, tip: 'Nouns become classes; identify aggregates and responsibilities.' },
      { name: 'Class design and patterns', minutes: 12, tip: 'Interfaces, key methods, where a pattern genuinely helps (strategy, state, observer).' },
      { name: 'Code the core flows', minutes: 15, tip: 'Implement the most important use case cleanly in TypeScript.' },
      { name: 'Extensions and testing', minutes: 5, tip: 'How would you add a new type or rule? Concurrency? How would you test it?' },
    ],
    rubric: [
      'Clarified scope and listed use cases',
      'Identified entities with clear single responsibilities',
      'Used interfaces and composition to keep the design open to extension',
      'Applied patterns only where they solved a real problem',
      'Wrote working, readable code for the core flow',
      'Discussed concurrency, error handling and tests',
    ],
    prompts: [
      { q: 'Design a parking lot system', link: '/lld/parking-lot/' },
      { q: 'Design an LRU cache and a simple key-value store', link: '/lld/lru-and-kv-store/' },
      { q: 'Design a rate limiter library', link: '/lld/rate-limiter/' },
      { q: 'Design an elevator control system', link: '/lld/elevator-system/' },
      { q: 'Design Splitwise (expense sharing)', link: '/lld/splitwise/' },
      { q: 'Design a vending machine', link: '/lld/behavioral-patterns/' },
      { q: 'Design a library management system', link: '/lld/lld-interview-framework/' },
      { q: 'Design a movie ticket booking system', link: '/lld/lld-interview-framework/' },
      { q: 'Design a logging framework with levels and sinks', link: '/lld/structural-patterns/' },
      { q: 'Design an in-memory pub/sub system', link: '/lld/behavioral-patterns/' },
      { q: 'Design a chess or tic-tac-toe game', link: '/lld/lld-interview-framework/' },
      { q: 'Design a notification service with multiple channels', link: '/lld/creational-patterns/' },
    ],
  },
  {
    key: 'coding',
    name: 'Coding',
    blurb: '45 minutes: one medium problem, talked through out loud.',
    phases: [
      { name: 'Clarify and examples', minutes: 5, tip: 'Restate the problem, confirm input sizes and edge cases, work an example by hand.' },
      { name: 'Approach and complexity', minutes: 8, tip: 'Brute force first, then optimise. State time and space complexity before coding.' },
      { name: 'Code', minutes: 20, tip: 'Clean, named helpers; narrate as you go.' },
      { name: 'Test and edge cases', minutes: 8, tip: 'Dry-run your example, then empty, one element, duplicates, large input.' },
      { name: 'Follow-ups', minutes: 4, tip: 'What if the input streams in? Is too big for memory? Must be concurrent?' },
    ],
    rubric: [
      'Clarified constraints and edge cases before coding',
      'Explained a brute-force approach and improved on it',
      'Stated time and space complexity correctly',
      'Wrote correct, readable code with good names',
      'Tested with examples and edge cases without being prompted',
      'Communicated throughout',
    ],
    prompts: [
      { q: 'Two Sum, then Three Sum', link: '/dsa/two-pointers/' },
      { q: 'Longest substring without repeating characters', link: '/dsa/sliding-window/' },
      { q: 'Subarray sum equals K', link: '/dsa/prefix-sums/' },
      { q: 'Daily temperatures (next warmer day)', link: '/dsa/stacks-and-monotonic-stacks/' },
      { q: 'Merge k sorted lists', link: '/dsa/heaps-and-priority-queues/' },
      { q: 'Top K frequent elements', link: '/dsa/heaps-and-priority-queues/' },
      { q: 'Number of islands', link: '/dsa/graphs-bfs-dfs/' },
      { q: 'Course schedule (detect a cycle / order courses)', link: '/dsa/topological-sort/' },
      { q: 'Network delay time', link: '/dsa/shortest-paths/' },
      { q: 'Lowest common ancestor of a binary tree', link: '/dsa/binary-trees/' },
      { q: 'Validate a binary search tree', link: '/dsa/binary-search-trees/' },
      { q: 'Implement autocomplete with a trie', link: '/dsa/tries/' },
      { q: 'Search in a rotated sorted array', link: '/dsa/binary-search/' },
      { q: 'Merge intervals', link: '/dsa/greedy-and-intervals/' },
      { q: 'Generate all subsets / permutations', link: '/dsa/backtracking/' },
      { q: 'Coin change', link: '/dsa/dp-fundamentals/' },
      { q: 'Longest common subsequence', link: '/dsa/dp-on-grids-and-strings/' },
      { q: 'Accounts merge', link: '/dsa/union-find-and-mst/' },
      { q: 'Reverse a linked list in groups of k', link: '/dsa/linked-lists/' },
      { q: 'Implement an LRU cache', link: '/lld/lru-and-kv-store/' },
    ],
  },
  {
    key: 'sql',
    name: 'SQL',
    blurb: '30 minutes: one dataset, escalating questions, run in your head or the book\'s playground.',
    phases: [
      { name: 'Clarify', minutes: 3, tip: 'Grain of the answer, definitions (revenue? active?), ties, NULLs, time zone, expected row count.' },
      { name: 'Write', minutes: 15, tip: 'Spot the pattern from the cue words, then build CTE by CTE, naming each step.' },
      { name: 'Test edge cases', minutes: 5, tip: 'Row count after each join, an entity with no rows, a tie, a NULL, a boundary timestamp.' },
      { name: 'Optimise', minutes: 5, tip: 'Which index serves it? Sargable filters, pre-aggregate before joining, EXISTS over COUNT.' },
      { name: 'Follow-ups', minutes: 2, tip: 'What changes at a billion rows, in a warehouse, or as a streaming job?' },
    ],
    rubric: [
      'Stated the grain of the result before writing',
      'Clarified at least one ambiguous definition',
      'Recognised the pattern and used a clean template',
      'Avoided fan-out, NULL and tie traps',
      'Verified the result with a sanity check',
      'Named the index or rewrite that keeps it fast',
    ],
    prompts: [
      { q: 'Customers who never placed an order', link: '/sql/joins-in-depth/' },
      { q: 'Employees who earn more than their manager', link: '/sql/self-joins-and-pairs/' },
      { q: 'Orders by status per month, as columns', link: '/sql/aggregation-and-pivots/' },
      { q: 'Second highest salary (NULL if none)', link: '/sql/subqueries/' },
      { q: 'Top three salaries in each department', link: '/sql/ranking-and-top-n-per-group/' },
      { q: 'Running total of revenue per customer', link: '/sql/running-totals-and-moving-averages/' },
      { q: 'Month-over-month revenue growth', link: '/sql/lag-lead-and-period-over-period/' },
      { q: 'Longest login streak per user', link: '/sql/gaps-and-islands/' },
      { q: 'Sessions with a 30-minute inactivity timeout', link: '/sql/sessionisation/' },
      { q: 'Overlapping room bookings', link: '/sql/date-and-range-queries/' },
      { q: 'Monthly cohort retention table', link: '/sql/cohorts-retention-and-funnels/' },
      { q: 'Latest status per order; delete duplicate events', link: '/sql/deduplication-and-latest-row/' },
      { q: 'Everyone under a manager, at any depth', link: '/sql/recursive-ctes/' },
      { q: 'Median order value without a median function', link: '/sql/medians-percentiles-and-statistics/' },
      { q: 'Customers who bought every product in a category', link: '/sql/tricky-sql-questions-and-mock-round/' },
    ],
  },
  {
    key: 'beh',
    name: 'Behavioural',
    blurb: '30 minutes: four questions, two to three minutes per answer plus follow-ups.',
    phases: [
      { name: 'Question 1', minutes: 7, tip: 'STAR: a sentence of situation, your task, mostly actions (I, not we), a measurable result.' },
      { name: 'Question 2', minutes: 7, tip: 'Pick a different story from your bank; show a different signal.' },
      { name: 'Question 3', minutes: 7, tip: 'Expect follow-ups: what would you do differently? what did others think?' },
      { name: 'Question 4', minutes: 7, tip: 'End with what you learned and how you applied it later.' },
      { name: 'Your questions', minutes: 2, tip: 'Ask something specific about the team, its challenges or how success is measured.' },
    ],
    rubric: [
      'Each answer followed STAR and stayed within about three minutes',
      'Focused on my own actions and decisions',
      'Quantified results and impact',
      'Showed reflection and learning, including from failure',
      'Stories matched the signal being tested (ownership, conflict, ambiguity, leadership)',
    ],
    prompts: [
      { q: 'Tell me about a time you disagreed with a teammate or manager.', link: '/beh/conflict-and-disagreement/' },
      { q: 'Tell me about a project that failed or a mistake you made.', link: '/beh/failure-and-feedback/' },
      { q: 'Tell me about a time you took ownership of something outside your role.', link: '/beh/ownership-and-ambiguity/' },
      { q: 'Describe a time you had to make a decision with incomplete information.', link: '/beh/ownership-and-ambiguity/' },
      { q: 'Tell me about the most technically complex thing you have built.', link: '/beh/communicating-in-technical-rounds/' },
      { q: 'Tell me about a time you received difficult feedback.', link: '/beh/failure-and-feedback/' },
      { q: 'Tell me about a time you influenced a decision without authority.', link: '/beh/senior-and-staff-signals/' },
      { q: 'Tell me about a production incident you handled.', link: '/dlv/postmortems/' },
      { q: 'Describe a time you mentored someone or raised the bar for your team.', link: '/beh/senior-and-staff-signals/' },
      { q: 'Tell me about a time you had to deliver under a tight deadline.', link: '/beh/leadership-principles/' },
      { q: 'Why do you want to join this company, and why now?', link: '/beh/how-behavioural-interviews-work/' },
      { q: 'Tell me about a time you simplified a complex system or process.', link: '/beh/story-bank/' },
    ],
  },
];
