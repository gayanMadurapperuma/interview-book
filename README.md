# The Interview Book

A plain-English, animated reference for backend and full-stack interviews. Every chapter explains how something actually works, with step-through diagrams, real code, common mistakes and a model interview answer.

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
| XII | AI Engineering | how LLMs work, choosing models, LLM APIs, streaming, structured outputs, multimodal input, prompt and context engineering, embeddings and vector search, RAG (basic, advanced, evaluation), tool calling, workflows and agents, MCP, multi-agent systems, evals and LLM judges, model migrations, cost and latency, reliability, observability, self-hosting, prompt injection, guardrails and compliance, three case studies |
| XIII | System Design Interviews | a bank of questions reported at Google, Meta, Amazon, Netflix, Microsoft and others grouped into pattern families, and five designs worked end to end — Ticketmaster, Uber, YouTube, Google Docs + Dropbox, ad-click aggregator — each with requirements, estimates, API and data model, deep dives, failures, a 45-minute script and variants |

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

- Chapters are MDX files in `book/src/content/<volume>/NN-slug.mdx`. The frontmatter is `title`, `part`, `order`, `level` and `summary`. Volumes and their parts are defined in `book/src/lib/subjects.ts`. Each volume also declares a `shelf` (the group it appears under in the Library menu and on the home page) and a one-line `tagline`.
- Components available in every chapter: `<Diagram>`, `<Analogy>`, `<Callout>`, `<InterviewAnswer>`, `<KeyTerms>`, `<Output>`, `<DemoLink>`, `<Scenario>`.
- `<Requirements functional nonFunctional outOfScope>` and `<Estimate title rows note>` are for System Design Interviews: the requirements board and back-of-envelope tables. `<QuestionBank />` renders `src/data/sd-questions.ts`.
- `<Scenario>` is for the Scenarios volume: a production question with a folded model answer (**What's going on / The fix / How you'd prove it**), optional `followups` slot, `difficulty` (`core`, `hard`, `staff`), `common`, `tags` and `see` cross-links. `npm test` checks that every `see` link points at a real chapter and that no question is repeated.
- Link to another chapter with a normal Markdown link from the site root, like `[Athena in depth](/de/athena-in-depth/)`. The base path is added when the page is built, and `npm test` checks that every such link points at a real chapter.
- `<Diagram>` renders Mermaid. Flowcharts can be stepped through with `steps`, sequence diagrams with `sequence` + `notes`, and architecture diagrams use AWS icons (`aws:lambda`, `aws:s3`, …). Read the layout rules at the top of `book/src/components/Diagram.astro` before drawing an architecture diagram.
- AWS icons come from `@iconify-json/logos` (CC0). To regenerate them: `node scripts/build-aws-icons.mjs` (run inside `book/`).

## Deployment

Every push to `main` runs `.github/workflows/static.yml`, which tests and builds the book and deploys it to GitHub Pages. The base path comes from the Pages configuration, so the site follows the repository name or a custom domain without code changes.
