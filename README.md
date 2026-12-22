# The Interview Book

A plain-English, animated reference for backend and full-stack interviews — and for the fundamentals that keep an engineer relevant in the AI era. Every chapter explains how something actually works, with step-through diagrams, real code, common mistakes and a model interview answer.

**Read it:** https://gayanmadurapperuma.github.io/interview-book/

## Volumes

| | Volume | Covers |
|---|---|---|
| I | JavaScript | values, scope, closures, prototypes, the event loop, modern syntax |
| II | Node.js | libuv, the event loop phases, streams, clustering, production services |
| III | TypeScript | the type system, generics, type-level programming, config |
| IV | Databases | SQL, transactions and isolation, indexes, replication, sharding, Redis |
| V | System Design | the interview method, distributed fundamentals, components, case studies |
| VI | APIs | HTTP, REST, GraphQL, gRPC, WebSockets and SSE |
| VII | Security | authentication, OAuth/OIDC, authorisation, web vulnerabilities, secrets |
| VIII | Kubernetes | containers, Docker, Kubernetes core, running Node in production |
| IX | AWS | IAM, VPC, EC2, ECS, EKS, Lambda, S3, RDS, DynamoDB, messaging, WAF and Shield, a production platform end to end |
| X | Scenarios | hard production scenarios with model answers: migrations, Postgres, caching, jobs, idempotency, the event loop, memory, deploys, scaling, integrations, incidents, multi-tenancy, security, refactoring, API evolution, JS/TS bugs, testing, Kubernetes, AWS, data pipelines, AI features in production |
| XI | Data Engineering | analytics modelling, file formats, CDC and zero-ETL, Kinesis/MSK/Firehose, the S3 lake with Glue and Lake Formation, Iceberg, Glue/EMR, Flink, Athena, Redshift, orchestration, data quality, governance and cost, QuickSight, two end-to-end case studies |
| XII | AI Engineering | how LLMs work, choosing models, LLM APIs, streaming, structured outputs, multimodal input, prompt and context engineering, embeddings and vector search, RAG (basic, advanced, evaluation), tool calling, workflows and agents, MCP, multi-agent systems, evals and LLM judges, model migrations, cost and latency, reliability, observability, self-hosting, prompt injection, guardrails and compliance, three case studies, engineering with coding agents and reviewing AI-written code, ML fundamentals and ML in production, ML/GenAI system design (recommendations, search ranking, an LLM inference platform, a chat assistant) |
| XIII | System Design Interviews | a bank of questions reported at Google, Meta, Amazon, Netflix, Microsoft and others grouped into pattern families, and five designs worked end to end — Ticketmaster, Uber, YouTube, Google Docs + Dropbox, ad-click aggregator — each with requirements, estimates, API and data model, deep dives, failures, a 45-minute script and variants — plus a payment system, web crawler, distributed job scheduler, typeahead and live comments |
| XIV | Algorithms & Data Structures | how to solve coding problems, Big-O, arrays and hashing, two pointers, sliding window, prefix sums, stacks, queues, linked lists, trees, heaps, tries, graphs, topological sort, shortest paths, union-find, binary search, backtracking, greedy, sorting, bits, dynamic programming, a pattern map and mock interviews — all in TypeScript |
| XV | Low-Level Design & Architecture | SOLID and design principles, UML for interviews, refactoring, creational/structural/behavioural patterns, backend patterns, concurrency in design, layered/clean/hexagonal, DDD, modular monoliths, and worked LLD problems (parking lot, LRU cache, rate limiter, elevator, Splitwise) |
| XVI | Behavioural & Career | how behavioural rounds work, STAR, a story bank, leadership principles, conflict, failure, ownership, senior and staff signals, communicating in technical rounds, résumé, offers and negotiation, a prep plan, staying relevant in the AI era |
| XVII | Computer Science Foundations | processes and threads, scheduling, virtual memory, file systems, I/O models, containers under the hood, concurrency, locks, deadlocks, memory models and atomics, concurrency models, networking, TCP/UDP, DNS, TLS, HTTP/1.1–3, the life of a request, compilers and runtimes, serialisation |
| XVIII | Testing & Delivery | testing strategy, unit/integration/contract/property/E2E/performance testing, TDD, Git workflows, code review, CI/CD, release strategies, feature flags, infrastructure as code, AWS CDK, SRE, incident management, on-call, postmortems |
| XIX | SQL Practice | the SQL interview round by pattern, in Postgres on one shared dataset: NULL logic, joins, self-joins, aggregation and pivots, subqueries, CTEs and set operations, ranking and top-N, running totals, LAG/LEAD, gaps and islands, sessionisation, date ranges, cohorts and funnels, deduplication, recursive CTEs, percentiles, JSONB, upserts, indexes, a pattern map and a mock round — every query runs in the browser |
| XX | Programming Foundations | start here if you are new: values, state and control flow, functions and recursion, programming paradigms, abstraction and modules, classes and objects, the four pillars of OOP, interfaces, composition, pure functions, immutability, closures, map/filter/reduce, currying, Option and Result, type systems, OOP vs functional, foundations interview questions |
| XXI | Technical Leadership | technical decisions and ADRs, architecture reviews, technical debt, estimation and risk, build vs buy, technical strategy and roadmaps, writing and stakeholders, mentoring and leading AI adoption |

Volumes IV, VII, VI, VIII and II also cover time-series and graph databases, threat modelling, supply-chain security and zero trust, webhooks and API versioning, Helm, GitOps, operators and service meshes, and testing and performance tuning in Node. Later additions cover storage engines and LSM trees, leader election and multi-region design, Linux in practice, observability, developer platforms, FinOps, transformers, fine-tuning, durable agents and agent security, and three more system designs (logging, e-commerce, multi-tenant SaaS).

## Practice and reference

- **Roadmap** (`/roadmap/`) — the long-term curriculum: ten stages plus continuous leadership, about 40 weeks at 8 hours a week. Every topic has chapters, something to build, something to break and a question to explain; one capstone project grows through all stages. Learned topics come back for review after 1, 4 and 12 weeks. Progress is kept in the browser, with export and import.
- **Learning paths** (`/paths/`) — week-by-week plans: a two-week crash course, backend mid-level, mid → senior, senior → staff, AI engineer and data engineer. Chapters you have read are ticked.
- **Flashcards** (`/practice/`) — every key term, interview question and scenario in the book (about 2,700 cards), scheduled with spaced repetition. Progress is kept in the browser.
- **SQL playground** — every query in SQL Practice runs in a real Postgres (PGlite, WebAssembly) loaded in the browser on first use. Practice problems check your answer against the expected output; changes are rolled back after each run.
- **Mock interview timer** (`/practice/mock/`) — time-boxed system design, low-level design, coding, SQL and behavioural rounds, with prompts linked to chapters, a scratchpad and a self-review rubric.
- **Glossary** (`/glossary/`) — every key term A to Z across all volumes, filterable, linked to its chapter.
- **Cheat sheets** (`/cheatsheets/<volume>/`) — printable revision sheets of key terms and interview answers.
- **Progress** — the home page shows how much of each volume you have read, and every chapter shows when it was last updated (from git, or a `reviewed` date in its frontmatter).

There's also an interactive **Demo Lab** that animates the JavaScript and Node.js event loops.

## Running it locally

```bash
cd book
npm install
npm run dev        # http://localhost:4321/interview-book/
npm test           # checks demo scenarios against real Node output
npm run build      # static site + search index in book/dist
```

## Writing

- Chapters are MDX files in `book/src/content/<volume>/NN-slug.mdx`. The frontmatter is `title`, `part`, `order`, `level` and `summary`, plus an optional `reviewed` date (YYYY-MM-DD) that is shown instead of the last git change. Volumes and their parts are defined in `book/src/lib/subjects.ts`. Each volume also declares a `shelf` (the group it appears under in the Library menu and on the home page) and a one-line `tagline`.
- Components available in every chapter: `<Diagram>`, `<Analogy>`, `<Callout>`, `<InterviewAnswer>`, `<KeyTerms>`, `<Output>`, `<DemoLink>`, `<Scenario>`, `<SqlExample>`, `<SqlProblem>`.
- SQL Practice queries live in `book/src/data/sql/items/*.ts` (schema and seed in `book/src/data/sql/`), and a chapter shows one with `<SqlExample id="…" />` or `<SqlProblem id="…" n={1} />`. `npm test` runs every query against PGlite and compares it with the stored output in `expected.json`; after adding or changing a query, regenerate that file with `UPDATE_SQL=1 npx vitest run tests/sql-practice.test.ts` (inside `book/`) and review the diff. Queries whose last statement has an `ORDER BY` are compared in order, so give them deterministic tie-breakers.
- `<Requirements functional nonFunctional outOfScope>` and `<Estimate title rows note>` are for System Design Interviews: the requirements board and back-of-envelope tables. `<QuestionBank />` renders `src/data/sd-questions.ts`.
- `<Scenario>` is for the Scenarios volume: a production question with a folded model answer (**What's going on / The fix / How you'd prove it**), optional `followups` slot, `difficulty` (`core`, `hard`, `staff`), `common`, `tags` and `see` cross-links. `npm test` checks that every `see` link points at a real chapter and that no question is repeated.
- Flashcards, the glossary and cheat sheets are built from each chapter's `<KeyTerms>`, `<InterviewAnswer>` and `<Scenario>` blocks (`book/src/lib/practice.ts`). The Roadmap lives in `book/src/data/roadmap.ts` (never rename its topic ids: they are saved in readers' browsers) and its progress logic in `book/src/lib/progress.ts`. Learning paths live in `book/src/data/paths.ts` and mock-interview prompts in `book/src/data/mock.ts`; `npm test` checks that their links resolve.
- Link to another chapter with a normal Markdown link from the site root, like `[Athena in depth](/de/athena-in-depth/)`. The base path is added when the page is built, and `npm test` checks that every such link points at a real chapter.
- `<Diagram>` renders Mermaid. Flowcharts can be stepped through with `steps`, sequence diagrams with `sequence` + `notes`, and architecture diagrams use AWS icons (`aws:lambda`, `aws:s3`, …). Read the layout rules at the top of `book/src/components/Diagram.astro` before drawing an architecture diagram.
- AWS icons come from `@iconify-json/logos` (CC0). To regenerate them: `node scripts/build-aws-icons.mjs` (run inside `book/`).

## Deployment

Every push to `main` runs `.github/workflows/static.yml`, which tests and builds the book and deploys it to GitHub Pages. The base path comes from the Pages configuration, so the site follows the repository name or a custom domain without code changes.
