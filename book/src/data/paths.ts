/**
 * Learning paths by role: week-by-week plans through the book. Each week lists chapters
 * (in reading order) and practice tasks. Every chapter link is checked by tests/paths.test.ts.
 */

export interface Week { title: string; focus: string; chapters: string[]; practice: string[] }
export interface Path {
  key: string;
  name: string;
  who: string;
  hours: string;
  outcome: string;
  weeks: Week[];
}

export const PATHS: Path[] = [
  {
    key: 'crash',
    name: 'Interview in two weeks',
    who: 'You already work as a backend engineer and have an interview loop coming up soon.',
    hours: '~2 hours a day',
    outcome: 'Refreshed fundamentals, a rehearsed system design approach, and a story bank ready for behavioural rounds.',
    weeks: [
      {
        title: 'Week 1 — fundamentals and coding',
        focus: 'The topics that come up in almost every backend loop, plus coding patterns.',
        chapters: ['/beh/interview-prep-plan/', '/js/event-loop/', '/js/promises/', '/node/event-loop-phases/', '/db/indexing/', '/db/isolation-levels/', '/dsa/solving-coding-problems/', '/dsa/pattern-map/', '/sql/sql-pattern-map/', '/cs/life-of-a-request/'],
        practice: ['Two timed coding mocks (45 min) on medium problems', 'Flashcards: JavaScript, Node and Databases, 20 new cards a day', 'Write five STAR stories using the story bank template'],
      },
      {
        title: 'Week 2 — system design and behavioural',
        focus: 'A repeatable system design framework and polished stories.',
        chapters: ['/sd/interview-framework/', '/sd/estimation/', '/sd/caching/', '/sd/delivery-idempotency/', '/sdi/what-top-companies-ask/', '/sdi/ticketmaster-requirements/', '/sdi/ticketmaster-design/', '/beh/star-method/', '/beh/story-bank/'],
        practice: ['Three system design mocks with the timer (URL shortener, Ticketmaster, a question from the bank)', 'One behavioural mock out loud, recorded', 'Review every wrong flashcard from week 1'],
      },
    ],
  },
  {
    key: 'mid',
    name: 'Backend engineer: towards mid-level',
    who: 'Junior engineers, bootcamp or CS graduates, and engineers moving into backend work.',
    hours: '~8 hours a week',
    outcome: 'Solid JavaScript, Node, TypeScript, SQL and HTTP fundamentals, core data structures, and your first system designs.',
    weeks: [
      { title: 'Week 1 — programming foundations', focus: 'The building blocks: state, OOP and functional programming.', chapters: ['/fnd/values-state-and-control-flow/', '/fnd/functions-and-recursion/', '/fnd/programming-paradigms/', '/fnd/classes-and-objects/', '/fnd/encapsulation-and-abstraction/', '/fnd/inheritance-and-polymorphism/', '/fnd/pure-functions-and-immutability/', '/fnd/first-class-functions/'], practice: ['Explain the four pillars of OOP out loud with one example each', 'Write the same small feature twice: once with a class, once with pure functions', 'Flashcards: Programming Foundations'] },
      { title: 'Week 2 — JavaScript foundations', focus: 'How the language really works.', chapters: ['/js/values-and-types/', '/js/functions/', '/js/scope/', '/js/closures/', '/js/this-keyword/', '/js/prototypes-and-classes/'], practice: ['Explain closures and this out loud in two minutes each', 'Flashcards: JavaScript'] },
      { title: 'Week 3 — async JavaScript and Node', focus: 'The event loop is the most-asked Node topic.', chapters: ['/js/event-loop/', '/js/microtasks-and-tasks/', '/js/promises/', '/js/async-await/', '/node/what-is-node/', '/node/event-loop-phases/', '/node/non-blocking-io/'], practice: ['Step through the event-loop demos in the Demo Lab', 'Predict the output of three async snippets, then run them'] },
      { title: 'Week 4 — TypeScript and building services', focus: 'Types that catch bugs; a real HTTP service.', chapters: ['/ts/why-typescript/', '/ts/unions-and-narrowing/', '/ts/generics/', '/node/http-servers/', '/node/errors-and-resilience/', '/api/http-fundamentals/', '/api/rest-design/'], practice: ['Build a small REST API with validation and error handling', 'Add unit tests with Vitest'] },
      { title: 'Week 5 — databases', focus: 'SQL, transactions and indexes.', chapters: ['/db/relational-model-sql/', '/db/schema-design/', '/db/acid/', '/db/indexing/', '/db/explain/', '/db/orms-pooling-nplus1/'], practice: ['Design a schema for an online shop and write five queries', 'Use EXPLAIN on a slow query and fix it with an index'] },
      { title: 'Week 6 — SQL interview patterns', focus: 'The SQL round, drilled in the in-browser Postgres playground.', chapters: ['/sql/solving-a-sql-question/', '/sql/null-and-three-valued-logic/', '/sql/joins-in-depth/', '/sql/aggregation-and-pivots/', '/sql/subqueries/', '/sql/ranking-and-top-n-per-group/', '/sql/running-totals-and-moving-averages/'], practice: ['Solve every practice problem in these chapters before opening the solution', 'One timed SQL mock with the timer'] },
      { title: 'Week 7 — data structures and coding patterns', focus: 'The patterns behind most coding questions.', chapters: ['/dsa/big-o-complexity/', '/dsa/arrays-and-strings/', '/dsa/hashing/', '/dsa/two-pointers/', '/dsa/sliding-window/', '/dsa/stacks-and-monotonic-stacks/'], practice: ['Two problems per pattern', 'One timed coding mock'] },
      { title: 'Week 8 — trees, graphs and more patterns', focus: 'Recursion, BFS and DFS.', chapters: ['/dsa/binary-trees/', '/dsa/binary-search/', '/dsa/heaps-and-priority-queues/', '/dsa/graphs-bfs-dfs/', '/dsa/backtracking/', '/dsa/dp-fundamentals/'], practice: ['Two timed coding mocks', 'Flashcards: Algorithms'] },
      { title: 'Week 9 — testing, Git and delivery', focus: 'How professional teams ship.', chapters: ['/dlv/testing-strategy/', '/dlv/unit-testing/', '/dlv/integration-testing/', '/dlv/git-workflows/', '/dlv/code-review/', '/dlv/ci-cd-pipelines/'], practice: ['Add integration tests with Testcontainers to your API', 'Set up a CI pipeline for it'] },
      { title: 'Week 10 — first system designs and behavioural', focus: 'Thinking in components; telling your story.', chapters: ['/sd/interview-framework/', '/sd/building-blocks/', '/sd/caching/', '/sd/url-shortener/', '/sd/rate-limiter/', '/beh/star-method/', '/beh/story-bank/'], practice: ['Two system design mocks (URL shortener, rate limiter)', 'Write your story bank'] },
    ],
  },
  {
    key: 'senior',
    name: 'Backend engineer: mid to senior',
    who: 'Engineers with a few years of experience aiming for senior roles and senior interview loops.',
    hours: '~8 hours a week',
    outcome: 'Depth in distributed systems, databases at scale, production operations, security and design — and the judgement to discuss trade-offs.',
    weeks: [
      { title: 'Week 1 — Node in production', focus: 'Performance, resilience and the runtime under load.', chapters: ['/node/libuv-thread-pool/', '/node/streams-and-backpressure/', '/node/scaling-cluster-workers/', '/node/graceful-shutdown/', '/node/profiling-and-diagnostics/', '/node/performance-tuning/'], practice: ['Profile a slow endpoint and fix it', 'Scenario flashcards: Node'] },
      { title: 'Week 2 — databases at scale', focus: 'Concurrency control, replication and sharding.', chapters: ['/db/isolation-levels/', '/db/mvcc-locks-deadlocks/', '/db/slow-query-patterns/', '/db/replication/', '/db/partitioning-sharding/', '/db/cdc-outbox/', '/scn/postgres-under-load/'], practice: ['Explain isolation anomalies with examples', 'Answer five database scenarios aloud'] },
      { title: 'Week 3 — advanced SQL', focus: 'Window-function patterns and the performance follow-up.', chapters: ['/sql/lag-lead-and-period-over-period/', '/sql/gaps-and-islands/', '/sql/date-and-range-queries/', '/sql/deduplication-and-latest-row/', '/sql/recursive-ctes/', '/sql/writing-data/', '/sql/making-sql-fast/'], practice: ['Run the mock SQL round in the tricky-questions chapter', 'For each query you write, name the index it needs'] },
      { title: 'Week 4 — distributed systems theory', focus: 'The ideas behind every system design answer.', chapters: ['/sd/cap-theorem/', '/sd/pacelc-consistency/', '/sd/time-and-clocks/', '/sd/consensus-quorums/', '/sd/delivery-idempotency/', '/sd/distributed-transactions/'], practice: ['Flashcards: System Design', 'Explain the outbox pattern and sagas without notes'] },
      { title: 'Week 5 — CS fundamentals', focus: 'Operating systems, concurrency and networking.', chapters: ['/cs/processes-and-threads/', '/cs/memory-and-virtual-memory/', '/cs/io-models/', '/cs/locks-and-synchronization/', '/cs/deadlocks-and-liveness/', '/cs/tcp-and-udp/', '/cs/tls-and-certificates/', '/cs/life-of-a-request/'], practice: ['Run through the CS fundamentals question list', 'Explain "what happens when you type a URL" at depth'] },
      { title: 'Week 6 — messaging, caching and resilience', focus: 'Building systems that survive failure.', chapters: ['/sd/caching/', '/sd/messaging/', '/sd/kafka/', '/sd/resilience-patterns/', '/sd/load-balancing/', '/scn/idempotency-retries-and-consistency/'], practice: ['System design mock: notification service', 'Design retries and idempotency for a payment flow'] },
      { title: 'Week 7 — design and architecture', focus: 'Clean code at the module and service level.', chapters: ['/lld/solid-principles/', '/lld/behavioral-patterns/', '/lld/layered-clean-hexagonal/', '/lld/ddd-tactical/', '/lld/modular-monoliths/', '/lld/lld-interview-framework/', '/lld/parking-lot/'], practice: ['Two LLD mocks with the timer', 'Refactor a messy module using the code smells chapter'] },
      { title: 'Week 8 — security and APIs', focus: 'Secure by design.', chapters: ['/sec/authentication/', '/sec/oauth-oidc/', '/sec/authorization/', '/sec/owasp-top-10/', '/sec/threat-modelling/', '/api/api-authentication/', '/api/webhooks/', '/api/versioning-and-evolution/'], practice: ['Threat model a feature you built', 'Flashcards: Security and APIs'] },
      { title: 'Week 9 — cloud, containers and delivery', focus: 'Running what you build.', chapters: ['/k8s/containers-and-docker/', '/k8s/workloads/', '/k8s/deploying-node-on-kubernetes/', '/aws/designing-a-node-service-on-aws/', '/dlv/release-strategies/', '/dlv/sre-fundamentals/', '/dlv/incident-management/'], practice: ['Describe your deployment pipeline end to end', 'Prepare an incident story using the postmortem structure'] },
      { title: 'Week 10 — system design interviews', focus: 'Full case studies at senior depth.', chapters: ['/sdi/what-top-companies-ask/', '/sdi/ticketmaster-requirements/', '/sdi/ticketmaster-deep-dives/', '/sdi/uber-requirements/', '/sdi/uber-deep-dives/', '/sdi/payment-system-design/', '/sdi/payment-system-deep-dives/'], practice: ['Three timed system design mocks', 'Self-review each with the rubric'] },
      { title: 'Week 11 — senior signals and the loop', focus: 'Showing seniority in every round.', chapters: ['/beh/senior-and-staff-signals/', '/beh/ownership-and-ambiguity/', '/beh/conflict-and-disagreement/', '/beh/communicating-in-technical-rounds/', '/beh/offers-and-negotiation/', '/scn/answering-scenario-questions/'], practice: ['Full mock loop: coding, system design, LLD, behavioural', 'Rehearse your strongest three stories'] },
    ],
  },
  {
    key: 'staff',
    name: 'Senior to staff engineer',
    who: 'Senior engineers preparing for staff-level roles, where design breadth, judgement and influence are assessed.',
    hours: '~6 hours a week',
    outcome: 'Staff-level system design depth, architecture judgement, reliability leadership, and stories that show influence beyond your team.',
    weeks: [
      { title: 'Week 1 — what staff interviews test', focus: 'Scope, ambiguity and influence.', chapters: ['/beh/senior-and-staff-signals/', '/beh/ownership-and-ambiguity/', '/beh/leadership-principles/', '/sdi/how-to-use-this-volume/'], practice: ['List three projects where you set direction across teams', 'Write them as STAR stories with business impact'] },
      { title: 'Week 2 — architecture at scale', focus: 'Boundaries and evolution.', chapters: ['/sd/coupling-microservices/', '/lld/ddd-strategic/', '/lld/modular-monoliths/', '/sd/cqrs-event-sourcing/', '/api/versioning-and-evolution/', '/scn/data-migrations-at-scale/'], practice: ['Write a one-page design doc for splitting a monolith', 'Argue both sides of microservices vs modular monolith'] },
      { title: 'Week 3 — deep distributed systems', focus: 'Consistency, consensus and multi-region.', chapters: ['/sd/consensus-quorums/', '/sd/replication-conflicts/', '/sd/distributed-transactions/', '/sd/availability/', '/sd/queueing-theory/', '/cs/memory-models-and-atomics/'], practice: ['Explain Raft and quorum reads to a peer', 'Estimate capacity for a multi-region service'] },
      { title: 'Week 4 — staff-level system design', focus: 'The hardest follow-ups.', chapters: ['/sdi/ticketmaster-at-scale/', '/sdi/youtube-at-scale/', '/sdi/docs-dropbox-at-scale/', '/sdi/ad-click-at-scale/', '/sdi/job-scheduler-deep-dives/', '/sdi/live-comments-deep-dives/'], practice: ['Two 60-minute design mocks, going to staff depth in deep dives', 'Record and critique your trade-off explanations'] },
      { title: 'Week 5 — reliability and operations leadership', focus: 'Owning production at organisation scale.', chapters: ['/dlv/sre-fundamentals/', '/dlv/on-call/', '/dlv/postmortems/', '/dlv/iac-in-practice/', '/k8s/gitops/', '/sd/slo-sla/'], practice: ['Define SLOs and an error-budget policy for a system you know', 'Prepare an incident story with systemic fixes'] },
      { title: 'Week 6 — platform and security strategy', focus: 'Golden paths and secure defaults.', chapters: ['/k8s/service-mesh/', '/k8s/operators-and-crds/', '/sec/zero-trust/', '/sec/supply-chain-security/', '/sec/threat-modelling/', '/aws/production-e2e-eks-platform/'], practice: ['Sketch a platform roadmap for 20 product teams', 'Threat model a cross-team system'] },
      { title: 'Week 7 — AI in the engineering organisation', focus: 'Leading teams through AI adoption.', chapters: ['/ai/ai-assisted-engineering/', '/ai/reviewing-ai-generated-code/', '/ai/design-llm-inference-platform/', '/ai/design-chat-assistant-product/', '/beh/staying-relevant-in-the-ai-era/'], practice: ['Write a short proposal for adopting coding agents safely in your org', 'Design an LLM platform for internal teams'] },
      { title: 'Week 8 — the loop', focus: 'Putting it together.', chapters: ['/beh/communicating-in-technical-rounds/', '/beh/offers-and-negotiation/', '/sdi/what-top-companies-ask/'], practice: ['Full mock loop with a staff-level peer', 'Prepare questions that probe team scope and expectations'] },
    ],
  },
  {
    key: 'ai',
    name: 'AI engineer (backend)',
    who: 'Backend engineers moving into building LLM-powered products and platforms.',
    hours: '~8 hours a week',
    outcome: 'Build, evaluate, secure and operate LLM features — RAG, agents, evals — and design ML and GenAI systems in interviews.',
    weeks: [
      { title: 'Week 1 — how LLMs work', focus: 'The mental model.', chapters: ['/ai/what-an-ai-engineer-does/', '/ai/how-llms-work/', '/ai/choosing-a-model/', '/ai/llm-apis/', '/ai/streaming-responses/'], practice: ['Build a streaming chat endpoint', 'Flashcards: AI Engineering'] },
      { title: 'Week 2 — prompting and context', focus: 'Getting reliable outputs.', chapters: ['/ai/structured-outputs/', '/ai/prompt-engineering/', '/ai/context-engineering/', '/ai/multimodal-input/'], practice: ['Extract structured data from documents with schema validation'] },
      { title: 'Week 3 — retrieval', focus: 'RAG end to end.', chapters: ['/ai/embeddings-and-vector-search/', '/ai/building-a-rag-pipeline/', '/ai/advanced-rag/', '/ai/evaluating-rag/'], practice: ['Build a RAG service over your docs with hybrid search', 'Create a small evaluation set'] },
      { title: 'Week 4 — tools and agents', focus: 'From workflows to agents.', chapters: ['/ai/tool-calling/', '/ai/workflows-and-agents/', '/ai/the-agent-loop/', '/ai/mcp/', '/ai/multi-agent-systems/'], practice: ['Build an agent with two tools and a step limit', 'Expose a tool via MCP'] },
      { title: 'Week 5 — evals and quality', focus: 'Measuring before shipping.', chapters: ['/ai/why-evals/', '/ai/grading-and-llm-judges/', '/ai/iterating-safely/', '/dlv/testing-strategy/'], practice: ['Add an LLM-judge eval to CI for your RAG service'] },
      { title: 'Week 6 — production, cost and security', focus: 'Operating AI features.', chapters: ['/ai/cost-and-latency/', '/ai/reliability-and-fallbacks/', '/ai/observability/', '/ai/prompt-injection/', '/ai/guardrails-and-privacy/', '/scn/ai-features-in-production/'], practice: ['Threat model your agent for prompt injection', 'Add tracing and cost metrics'] },
      { title: 'Week 7 — ML foundations', focus: 'Speak ML with data scientists.', chapters: ['/ai/ml-fundamentals/', '/ai/ml-in-production/', '/ai/serving-and-self-hosting/', '/ai/ai-assisted-engineering/', '/ai/reviewing-ai-generated-code/'], practice: ['Explain precision, recall and data leakage with examples'] },
      { title: 'Week 8 — AI system design interviews', focus: 'GenAI and ML design rounds.', chapters: ['/ai/design-chat-assistant-product/', '/ai/design-llm-inference-platform/', '/ai/design-recommendation-system/', '/ai/design-search-ranking/', '/ai/case-support-assistant/'], practice: ['Three timed design mocks: ChatGPT-style assistant, recommendations, LLM platform'] },
    ],
  },
  {
    key: 'data',
    name: 'Data engineer (AWS)',
    who: 'Backend engineers and analysts moving into data engineering on AWS.',
    hours: '~8 hours a week',
    outcome: 'Design batch and streaming pipelines, lakehouses and warehouses on AWS, with quality, governance and cost under control.',
    weeks: [
      { title: 'Week 1 — foundations', focus: 'What data engineering is and how data is modelled.', chapters: ['/de/what-is-data-engineering/', '/de/modelling-for-analytics/', '/de/file-formats-and-partitioning/', '/db/relational-model-sql/', '/cs/data-encoding-and-serialization/'], practice: ['Model a star schema for an e-commerce business'] },
      { title: 'Week 2 — SQL for analytics', focus: 'The SQL round every data interview includes.', chapters: ['/sql/ranking-and-top-n-per-group/', '/sql/running-totals-and-moving-averages/', '/sql/gaps-and-islands/', '/sql/sessionisation/', '/sql/cohorts-retention-and-funnels/', '/sql/medians-percentiles-and-statistics/', '/sql/sql-pattern-map/'], practice: ['Build a cohort retention table and a funnel in the playground', 'Two timed SQL mocks'] },
      { title: 'Week 3 — ingestion', focus: 'Getting data in reliably.', chapters: ['/de/batch-ingestion-and-cdc/', '/db/cdc-outbox/', '/de/streaming-kinesis-and-msk/', '/sd/kafka/'], practice: ['Design CDC from Postgres into S3'] },
      { title: 'Week 4 — the lake and lakehouse', focus: 'Storage and table formats.', chapters: ['/de/s3-data-lake/', '/de/iceberg-on-aws/', '/db/data-lakes/', '/aws/s3/'], practice: ['Set up an Iceberg table and run time-travel queries'] },
      { title: 'Week 5 — processing', focus: 'Batch and streaming transformations.', chapters: ['/de/glue-etl-and-emr/', '/de/stream-processing/', '/sd/kinesis-stream-processing/', '/sdi/ad-click-requirements/', '/sdi/ad-click-deep-dives/'], practice: ['Explain watermarks and late data with an example'] },
      { title: 'Week 6 — query engines and warehouses', focus: 'Athena and Redshift.', chapters: ['/de/athena-in-depth/', '/de/redshift-architecture/', '/de/redshift-performance/', '/db/time-series-databases/'], practice: ['Optimise a slow Athena query with partitioning and compression'] },
      { title: 'Week 7 — orchestration and quality', focus: 'Reliable pipelines.', chapters: ['/de/orchestration/', '/de/data-quality-and-observability/', '/sdi/job-scheduler-design/', '/dlv/infrastructure-as-code/'], practice: ['Add data quality checks and alerts to a pipeline'] },
      { title: 'Week 8 — governance, security and BI', focus: 'Trust and access.', chapters: ['/de/governance-security-and-cost/', '/de/quicksight/', '/sec/secrets-and-cloud-security/', '/aws/iam/'], practice: ['Design row-level access for a multi-tenant dashboard'] },
      { title: 'Week 9 — case studies and interviews', focus: 'Putting it together.', chapters: ['/de/case-clickstream-analytics/', '/de/case-postgres-cdc-to-redshift/', '/scn/data-pipelines-and-analytics/', '/ai/ml-in-production/'], practice: ['Two design mocks: clickstream analytics and CDC to Redshift'] },
    ],
  },
];
