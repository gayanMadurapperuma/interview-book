export type SubjectKey = 'js' | 'node' | 'ts' | 'db' | 'sd' | 'api' | 'sec' | 'k8s' | 'aws' | 'scn' | 'de' | 'ai' | 'sdi' | 'dsa' | 'lld' | 'beh' | 'cs' | 'dlv' | 'sql' | 'fnd' | 'lead';

export type ShelfKey = 'lang' | 'cs' | 'backend' | 'infra' | 'data-ai' | 'practice';

/** Shelves group volumes in the Library menu and on the home page. A new volume only declares its shelf. */
export const SHELVES: { key: ShelfKey; name: string }[] = [
  { key: 'lang', name: 'Languages' },
  { key: 'cs', name: 'Computer Science' },
  { key: 'backend', name: 'Backend' },
  { key: 'infra', name: 'Infrastructure' },
  { key: 'data-ai', name: 'Data & AI' },
  { key: 'practice', name: 'Practice' },
];

export interface Subject {
  key: SubjectKey;
  name: string;
  short: string;
  volume: string;
  shelf: ShelfKey;
  /** One line for the Library menu. */
  tagline: string;
  blurb: string;
  parts: string[];
}

export const SUBJECTS: Subject[] = [
  {
    key: 'js', name: 'JavaScript', short: 'JS', volume: 'I', shelf: 'lang',
    tagline: 'Values, scope, prototypes and the event loop.',
    blurb: 'How the language really works: values, scope, objects, and the event loop that makes asynchronous code possible.',
    parts: ['Foundations', 'Engine & memory', 'Scope & functions', 'Objects & prototypes', 'Asynchrony', 'Modern JavaScript'],
  },
  {
    key: 'node', name: 'Node.js', short: 'Node', volume: 'II', shelf: 'lang',
    tagline: 'libuv, streams, scaling and production services.',
    blurb: 'JavaScript on the server: libuv, the six-phase event loop, streams, scaling across cores, and running services in production.',
    parts: ['Runtime', 'Core APIs', 'Building services', 'Production'],
  },
  {
    key: 'ts', name: 'TypeScript', short: 'TS', volume: 'III', shelf: 'lang',
    tagline: 'A type system that makes wrong code hard to write.',
    blurb: 'A type system that exists only at compile time — how to use it to make wrong code impossible to write.',
    parts: ['Foundations', 'Classes & OOP', 'Type-level programming', 'Config & practice'],
  },
  {
    key: 'db', name: 'Databases', short: 'DB', volume: 'IV', shelf: 'backend',
    tagline: 'SQL, transactions, indexes and scaling data.',
    blurb: 'Relational fundamentals, transactions and isolation, indexes and query plans, and how data stores scale.',
    parts: ['Fundamentals', 'Transactions', 'Performance', 'Scale', 'Data platform', 'Specialised databases', 'Storage internals'],
  },
  {
    key: 'sd', name: 'System Design', short: 'SD', volume: 'V', shelf: 'backend',
    tagline: 'Distributed fundamentals and designing out loud.',
    blurb: 'The theory behind large systems, and a repeatable way to design one out loud in an interview.',
    parts: ['The interview', 'Distributed fundamentals', 'Guarantees & data flow', 'Performance & reliability', 'Architecture', 'Core components', 'Case studies', 'Operating at scale'],
  },
  {
    key: 'api', name: 'APIs', short: 'API', volume: 'VI', shelf: 'backend',
    tagline: 'HTTP, REST, GraphQL, gRPC and real-time.',
    blurb: 'HTTP from the ground up, REST and GraphQL done properly, and when gRPC, WebSockets or server-sent events fit better.',
    parts: ['HTTP', 'REST', 'GraphQL', 'Beyond request–response', 'API operations'],
  },
  {
    key: 'sec', name: 'Security', short: 'Sec', volume: 'VII', shelf: 'infra',
    tagline: 'Auth, OAuth, web vulnerabilities and secrets.',
    blurb: 'Authentication, OAuth and tokens, authorisation, the classic web vulnerabilities, and keeping secrets and infrastructure safe.',
    parts: ['Foundations', 'Identity', 'Web security', 'Infrastructure security', 'Secure engineering'],
  },
  {
    key: 'k8s', name: 'Kubernetes', short: 'K8s', volume: 'VIII', shelf: 'infra',
    tagline: 'Containers, Kubernetes and running in production.',
    blurb: 'Containers and Docker, how Kubernetes schedules and connects them, and running a production Node service on a cluster.',
    parts: ['Containers', 'Kubernetes core', 'Running in production', 'Platform engineering'],
  },
  {
    key: 'aws', name: 'AWS', short: 'AWS', volume: 'IX', shelf: 'infra',
    tagline: 'IAM, networking, compute, storage and messaging.',
    blurb: 'The AWS services interviews keep coming back to: IAM, networking, compute from EC2 to ECS, EKS and Lambda, S3, RDS, DynamoDB, messaging, edge security with WAF and Shield, and a full production platform end to end.',
    parts: ['Foundations', 'Compute', 'Storage & data', 'Integration & operations'],
  },
  {
    key: 'scn', name: 'Scenarios', short: 'Scn', volume: 'X', shelf: 'practice',
    tagline: 'Production problems with model answers.',
    blurb: 'Hard production scenarios of the kind senior backend interviews ask: something broke, or is about to. For each one: the likely cause, the redesign, and how you would prove the fix works. Includes data pipeline and analytics scenarios.',
    parts: ['How to answer', 'Data', 'Async work', 'Node runtime', 'Scale & reliability', 'Security & tenancy', 'Design & code', 'Platform', 'Data platform', 'AI in production'],
  },
  {
    key: 'de', name: 'Data Engineering', short: 'DE', volume: 'XI', shelf: 'data-ai',
    tagline: 'Lakes, warehouses, pipelines and BI on AWS.',
    blurb: 'Analytics on AWS from the ground up: modelling, ingestion and streaming, the S3 lake with Glue and Iceberg, Athena and Redshift, orchestration, data quality, QuickSight, and two pipelines built end to end.',
    parts: ['Foundations', 'Ingestion', 'Storage & lake', 'Processing', 'Warehouse & query', 'Operations', 'Serving & BI', 'Case studies'],
  },
  {
    key: 'ai', name: 'AI Engineering', short: 'AI', volume: 'XII', shelf: 'data-ai',
    tagline: 'Building products on LLMs: RAG, agents, evals.',
    blurb: 'Shipping features on top of large language models as a backend engineer: how models work, calling them well, prompt and context engineering, retrieval, tools and agents, MCP, evals, cost and reliability in production, security, and three systems built end to end.',
    parts: ['Foundations', 'Talking to models', 'Prompts & context', 'Retrieval', 'Tools & agents', 'Evals', 'Production', 'Safety & security', 'Case studies', 'Engineering with AI', 'ML foundations', 'ML system design', 'Going deeper'],
  },
  {
    key: 'sdi', name: 'System Design Interviews', short: 'SDI', volume: 'XIII', shelf: 'backend',
    tagline: 'Five full interview designs, one per pattern family.',
    blurb: 'What top companies ask in the system design round, grouped into pattern families, and five designs worked end to end the way you would in the interview: requirements, estimates, APIs and data, the high-level design, algorithm deep dives, failure handling, and how to adapt each pattern to related questions.',
    parts: ['Start here', 'Ticketmaster', 'Uber', 'YouTube', 'Docs & Dropbox', 'Ad-click aggregator', 'Payment system', 'Web crawler', 'Job scheduler', 'Typeahead', 'Live comments', 'Logging platform', 'E-commerce', 'Multi-tenant SaaS'],
  },
  {
    key: 'fnd', name: 'Programming Foundations', short: 'Fnd', volume: 'XX', shelf: 'cs',
    tagline: 'OOP, functional and the building blocks. Start here.',
    blurb: 'The building blocks under every other volume, from zero: values, state and functions, programming paradigms, the pillars of object-oriented programming, pure functions and immutability, type systems, and when to use which style.',
    parts: ['How programs are built', 'Object-oriented programming', 'Functional programming', 'Putting it together'],
  },
  {
    key: 'dsa', name: 'Algorithms & Data Structures', short: 'DSA', volume: 'XIV', shelf: 'cs',
    tagline: 'The coding round: patterns, proofs and TypeScript.',
    blurb: 'Everything the coding round tests, in TypeScript: complexity, the core data structures, graph and tree algorithms, the problem-solving patterns that cover most interview questions, dynamic programming, and how to work through a problem out loud.',
    parts: ['Foundations', 'Linear structures', 'Trees & heaps', 'Graphs', 'Techniques', 'Dynamic programming', 'Interview practice'],
  },
  {
    key: 'lld', name: 'Low-Level Design & Architecture', short: 'LLD', volume: 'XV', shelf: 'backend',
    tagline: 'SOLID, patterns, clean architecture, LLD rounds.',
    blurb: 'Designing code that lasts: SOLID and the design patterns backends actually use, clean and hexagonal architecture, domain-driven design, refactoring, and the low-level design interview worked end to end on six classic problems.',
    parts: ['Principles', 'Design patterns', 'Architecture', 'LLD interviews'],
  },
  {
    key: 'beh', name: 'Behavioural & Career', short: 'Beh', volume: 'XVI', shelf: 'practice',
    tagline: 'Stories, seniority signals, offers and growth.',
    blurb: 'The rounds that decide the level: building STAR stories, leadership-principle questions, conflict and failure, what senior and staff signals look like, the resume, negotiating an offer, a prep plan, and staying relevant as AI changes the job.',
    parts: ['The behavioural round', 'Stories', 'Seniority', 'Career'],
  },
  {
    key: 'cs', name: 'Computer Science Foundations', short: 'CS', volume: 'XVII', shelf: 'cs',
    tagline: 'OS, concurrency, networking and how code runs.',
    blurb: 'The theory under every backend: processes, threads, memory and file systems; concurrency, locks and memory models; how networks deliver a request from DNS to TCP, TLS and HTTP/3; and how code is compiled, run and encoded.',
    parts: ['Operating systems', 'Concurrency', 'Networking', 'Runtimes & data', 'Linux in practice'],
  },
  {
    key: 'dlv', name: 'Testing & Delivery', short: 'Dlv', volume: 'XVIII', shelf: 'infra',
    tagline: 'Tests, CI/CD, IaC, releases and on-call.',
    blurb: 'Getting changes to production safely: the testing strategy from unit to contract and property-based tests, TDD, Git workflows, CI/CD pipelines, infrastructure as code with Terraform and CDK, release strategies, SRE practice and incident management.',
    parts: ['Testing', 'Delivery', 'Infrastructure as code', 'Reliability', 'Observability & platforms'],
  },
  {
    key: 'sql', name: 'SQL Practice', short: 'SQL', volume: 'XIX', shelf: 'cs',
    tagline: 'SQL interview patterns, runnable in Postgres.',
    blurb: 'The SQL round, drilled by pattern on one shared dataset: joins and anti-joins, aggregation and pivots, subqueries, window functions, top-N per group, gaps and islands, sessions, date ranges, cohorts and funnels, recursive queries, and writing fast, correct Postgres. Every query runs in your browser.',
    parts: ['Foundations', 'Core patterns', 'Window functions', 'Time and ranges', 'Advanced', 'Interview practice'],
  },
  {
    key: 'lead', name: 'Technical Leadership', short: 'Lead', volume: 'XXI', shelf: 'practice',
    tagline: 'Decisions, debt, strategy, writing and mentoring.',
    blurb: 'The work that starts where the code ends: making and recording decisions, reviewing architecture, managing technical debt, estimating with honesty, choosing what to build or buy, setting a strategy, writing so that people act, and growing the engineers around you as AI changes the job.',
    parts: ['Decisions', 'Planning', 'People'],
  },
];

export const subjectByKey = Object.fromEntries(SUBJECTS.map((s) => [s.key, s])) as Record<SubjectKey, Subject>;

export const withBase = (path: string) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return base + (path.startsWith('/') ? path : '/' + path);
};
