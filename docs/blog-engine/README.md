# Agentic blog engine: docs

Written 30-Dec-2026. Planning only: nothing here is built yet.

An AWS-hosted agent (Claude on Amazon Bedrock) finds the topics most worth writing about for innovgeist.com. It reads what already ranks and writes an original post in our format, with sources. It takes the screenshots it can and asks the team for the images it can't get. It then opens a GitHub PR with the post as a content file. A human reviews and merges. Nothing publishes on its own.

This replaces the "research → draft" part of the P7 content engine (T7.2, T7.3) in `../../../CLAUDE.md`. n8n stays for distribution (T7.4).

| Doc | What it covers |
|---|---|
| [01-prd.md](01-prd.md) | Product requirements: problem, goals, non-goals, users, requirements, success metrics, risks |
| [02-process.md](02-process.md) | End-to-end process, stage by stage, with every human touchpoint and the job states |
| [03-architecture-aws.md](03-architecture-aws.md) | AWS architecture (Bedrock, AgentCore, Step Functions…), options compared, security, cost model |
| [04-content-format.md](04-content-format.md) | What the agent writes into the repo: the MDX file, the reusable blocks (table, chart, figure, steps, embed), how new blocks get added |
| [05-agent-spec.md](05-agent-spec.md) | Each agent stage: job, model, tools (with input/output), prompt rules, guardrails, originality rules |
| [06-team-workflow.md](06-team-workflow.md) | What the team does: approve topics, fulfil image requests, review PRs, checklists |
| [07-build-plan.md](07-build-plan.md) | What needs to be done, in order, with done-checks: site changes first, then AWS, then a 5-post pilot |

## Read the existing docs first

These already define the content rules the engine must follow:
- `../../../docs/content-model.md`: fields, allowed components, the claims rule, and §9, the contract for any content engine.
- `../../../docs/blog-builder.md`: the blog frontmatter (`hero`, `comparisons`, `charts`) and how a post is laid out.
- `../../../docs/keywords.md`, `../../../docs/ia.md`: allowed slugs, keywords, money pages.
- `src/content/schema.ts`, `src/content/validate.ts`: the Zod schemas and the validator (`npm run content:check`).
