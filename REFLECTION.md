# Reflection

## What I Learned Using AI Agents

Working with Claude Code on this FuelEU Maritime compliance platform revealed both the strengths and boundaries of AI-assisted development. The most valuable capability was the agent's ability to process the dense regulatory PDF and extract the precise mathematical formulas — Compliance Balance, GHG intensity targets, banking rules, and pooling constraints — then translate them directly into TypeScript domain logic. What would have been hours of careful reading became a structured extraction in minutes.

The hexagonal architecture emerged naturally from the conversation: once the domain entities were clear, the agent could scaffold ports, adapters, and use cases in a single pass, maintaining proper dependency direction (core depends on nothing, adapters depend on core). This mechanical scaffolding is where AI excels — it doesn't fatigue on boilerplate.

## Efficiency Gains vs Manual Coding

The greatest time savings came from three areas:

1. **Regulatory comprehension to code** — Converting Articles 20 (Banking) and 21 (Pooling) into validated business logic, including edge cases like "deficit ship cannot exit worse" and "surplus ship cannot exit negative." Manually, this requires re-reading the regulation multiple times; the agent processed it in one pass.

2. **Full-stack scaffolding** — Setting up both a TypeScript Express backend with Prisma and a React Vite frontend with TailwindCSS, including proper hexagonal structure in both, would typically take a full day. The agent completed it in under an hour including debugging.

3. **Test generation** — The agent produced 27 passing tests (13 backend, 14 frontend) covering not just happy paths but edge cases like negative CB banking attempts, over-applying banked surplus, and invalid pool creation.

## Where AI Struggled

The agent hit real friction with environment-level issues: a Prisma 7 breaking change, a TypeScript deprecation, and a PostgreSQL port conflict. These required iterative debugging cycles. The lesson is that AI is strongest with application logic and weakest with version-specific tooling changes that postdate its training data.

## Improvements for Next Time

- Start with a Docker Compose setup to avoid environment surprises
- Use integration tests with a test database instead of mocking repositories
- Add API documentation (OpenAPI/Swagger) generated from the route definitions
- Implement proper error codes beyond string messages
- Add the borrowing mechanism (Article 20) alongside banking for completeness
