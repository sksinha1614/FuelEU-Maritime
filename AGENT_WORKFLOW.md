# AI Agent Workflow Log

## Agents Used

- **Claude Code (Opus 4.6)** — Primary agent for architecture design, code generation, debugging, and testing

## Prompts & Outputs

### Example 1: Project Architecture Planning

**Prompt:** "Understand the FuelEU Maritime assignment and plan the project structure"

**Output:** Claude Code analyzed the PDF reference document (EU Regulation 2023/1805) extracting key formulas:
- Compliance Balance = (GHGIEtarget - GHGIEactual) x Energy
- Target 2025 = 89.3368 gCO2eq/MJ
- Banking/Pooling rules from Articles 20-21

Then designed a hexagonal architecture with clear domain/application/ports/adapters separation for both frontend and backend.

### Example 2: Database Schema Design

**Prompt:** Generated from architecture plan — Prisma schema for routes, ship_compliance, bank_entries, pools, pool_members.

**Output:** Complete Prisma schema with proper relationships, field mappings, and unique constraints. Required correction: Prisma 7 had breaking changes with `datasource.url`, so Claude downgraded to Prisma 5 for stability.

### Example 3: Pooling Greedy Allocation

**Prompt:** Implement Article 21 pooling with greedy allocation algorithm

**Output:** Generated `CreatePool` use case with:
- Sort surplus ships descending
- Sort deficit ships by most negative first
- Transfer surplus to cover deficits greedily
- Validate: deficit ships can't exit worse, surplus ships can't exit negative

### Example 4: Frontend Tab Components

**Prompt:** Create React components for 4 dashboard tabs following hexagonal architecture

**Output:** Generated complete tab components (RoutesTab, CompareTab, BankingTab, PoolingTab) with:
- API integration via port interfaces
- TailwindCSS styling
- Recharts bar chart for comparison
- Error handling and loading states

## Validation / Corrections

1. **TypeScript 6 Compatibility:** Claude initially used `baseUrl` in tsconfig which is deprecated in TS 7. Detected via compiler error and removed.

2. **Prisma 7 Breaking Change:** `datasource.url` config moved to `prisma.config.ts` in v7. Claude detected the error and downgraded to Prisma 5.

3. **PostgreSQL Port Conflict:** Existing PostgreSQL 17 was on port 5432. Claude detected the conflict, started Homebrew PG16 on port 5433, and updated the .env.

4. **Jest Types in TS 6:** Test files couldn't find `jest` global types. Claude created a separate `tests/tsconfig.json` with `types: ["jest", "node"]`.

5. **Test Selector Conflict:** "Routes" text appeared in both tab button and h2. Claude switched from `getByText` to `getAllByRole('button')` for more robust selectors.

6. **Missing peer dependency:** `react-is` was needed by recharts in Vite 8 / rolldown. Detected via build error and installed.

## Observations

### Where agent saved time
- Architecture scaffolding (50+ files) in minutes vs hours
- Boilerplate generation (Prisma schema, Express controllers, React components)
- Formula extraction from regulatory PDF text
- Test generation covering happy paths and edge cases simultaneously

### Where it failed or hallucinated
- Assumed Prisma 7 would work like Prisma 5 (breaking API change)
- Assumed TypeScript 6 still supported `baseUrl` without deprecation
- Initially didn't account for existing PostgreSQL instance on the system

### How tools were combined effectively
- Claude Code's plan mode explored the codebase and regulation before any code was written
- Task tracking kept implementation organized across 7 phases
- Parallel file creation (multiple Write calls) sped up scaffolding
- Iterative compile-test-fix cycles caught issues early

## Best Practices Followed

1. **Plan before code** — Used plan mode to design full architecture before writing any files
2. **Incremental verification** — Compiled and tested after each phase
3. **Domain-first design** — Entities and ports created before adapters
4. **No framework in core** — Domain logic is pure TypeScript with zero imports from Express/React/Prisma
5. **Test-driven edge cases** — Tests cover negative CB banking, over-apply, invalid pools
