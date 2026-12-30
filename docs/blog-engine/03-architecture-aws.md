# 03 Architecture on AWS

> Service names, model availability and prices change. Before building, check the AWS console and these pages for your region: Amazon Bedrock model access, Bedrock pricing (https://aws.amazon.com/bedrock/pricing/), Bedrock AgentCore docs, and the Claude on Bedrock docs (https://platform.claude.com/docs/en/build-with-claude/claude-on-amazon-bedrock).

## 1. Options compared

| Option | What it is | Good | Bad | Verdict |
|---|---|---|---|---|
| **A. Bedrock Agents (classic)** | Console-configured agent with "action groups" (Lambda tools) and Knowledge Bases | Quick to start, managed | The loop is hidden. Weak for long multi-stage jobs, browsing and screenshots. Hard to version prompts in git | No |
| **B. Step Functions + Claude on Bedrock + AgentCore tools** | A Step Functions state machine runs the stages. Each stage is a small agent loop (Lambda or an AgentCore Runtime container) calling Claude on Bedrock with our own tools. AgentCore Browser does browsing and screenshots, AgentCore Code Interpreter runs the repo validator | Deterministic stages, retries per stage, a native "wait for human" (task tokens), cheap when idle, everything in git, full logs | More to set up than A | **Recommended** |
| **C. Claude Managed Agents on Bedrock** | Anthropic-hosted agent loop + sandbox, reachable on Bedrock (beta, with fewer features than on the Claude API) | Least loop code. The sandbox can run git and the validator | Beta. Feature gaps on Bedrock. Less fit for human-wait steps across days | Revisit later |
| **D. n8n AI Agent on our VM** (the original T7.2 plan) | n8n workflows calling Claude | ₹0 infra, already planned | Browsing/screenshots, long loops and retries are awkward. Harder to test and version | Keep n8n for triggers and distribution only |
| **E. Claude Agent SDK / Strands Agents inside AgentCore Runtime** | An agent framework (built-in tools, subagents) hosted on AgentCore Runtime | Powerful, fewer tools to write | One big autonomous agent is harder to control and cost-cap than stages | Acceptable inside one stage (e.g. Visuals) if it helps |

**Decision proposed: B.** One state machine, one Lambda/Runtime per stage, each stage a short tool-using Claude loop with a strict output schema. Option E can be used *inside* a stage later.

## 2. Components

| Component | AWS service | Notes |
|---|---|---|
| Orchestrator | **AWS Step Functions** (Standard workflow) | One execution per job. `waitForTaskToken` for human steps (topic approval, image requests, `@engine` comments). Per-stage retry/catch |
| Scheduler | **EventBridge Scheduler** | Weekly discovery, weekly refresh scan, monthly GSC pull |
| Model calls | **Amazon Bedrock**: Claude | Opus-class for brief, draft and fact-check; Haiku-class for extraction, scoring and classification. Model IDs come from config, not code (see §3) |
| Agent compute | **AWS Lambda** (short stages) and/or **Bedrock AgentCore Runtime** (long stages such as Visuals and Draft-with-fix-loop) | TypeScript, same language as the site, so it can reuse `src/content/schema.ts` |
| Browser | **Bedrock AgentCore Browser** (managed headless Chrome, driven over Playwright/CDP) | Reads JS pages, full-page and element screenshots. Fallback: Playwright in a Lambda container image |
| Running the validator | **AgentCore Code Interpreter** or a Lambda container with Node + git | Clone the site repo (shallow), drop in the draft, run `npm run content:check` |
| Memory | **AgentCore Memory** (optional) or the job record | Style notes and past reviewer edits ("Rahul always removes X") fed to the writer |
| Tool gateway | **AgentCore Gateway** (optional) | Exposes the search API, GSC and GitHub tools as MCP tools with auth. Plain Lambda tools are fine for v0 |
| Files | **S3**: `innovgeist-blog-engine` bucket | `research/<jobId>/…` snapshots, `images/<jobId>/…`, `drafts/<jobId>/…`. Lifecycle: research snapshots kept 1 year (proof for claims) |
| Job state | **MongoDB Atlas** `innovgeist-site.blog_jobs` + `blog_topics` (recommended: the admin panel already uses Atlas) or DynamoDB | The admin "Blog" tab reads and writes it directly |
| Secrets | **AWS Secrets Manager** | GitHub App private key, search API keys, GSC service account, demo logins, Atlas URI |
| Search | External API behind one `web_search` tool | SerpAPI (already planned), Brave Search API, Tavily or Exa. **Claude on Bedrock has no built-in web search/fetch tool**, so we bring our own |
| GitHub | **GitHub App** "innovgeist-blog-engine" on `replyre/innovgeist-rebuild` | Contents + PR write only. Can't merge (branch protection) |
| Notifications | Resend (site already uses it) + admin panel | Email to reviewer/team on PR open, image request, `needs_input` |
| Logs / cost | **CloudWatch** + AgentCore Observability + a `cost` field per job | Tokens × price per call, browser minutes, search calls. Budget alarm in **AWS Budgets** |
| CI on PRs | **GitHub Actions** (doesn't exist yet in the repo) | `npm ci`, `content:check`, typecheck, lint, build. Vercel preview |

## 3. Models

Use config so models can change without a deploy (`ENGINE_MODEL_MAIN`, `ENGINE_MODEL_CHEAP`).

| Role | Suggested model | Bedrock ID form |
|---|---|---|
| Brief, draft, fact-check, `@engine` edits | Claude Opus 5.6 | `global.anthropic.claude-opus-5-6` (Opus 5.6 is served on the `bedrock-runtime` endpoint; use the cross-region `global.` or `us.` prefix your account has) |
| Extraction, topic scoring, redaction detection, alt text | Claude Haiku 5.5 | `anthropic.claude-haiku-5-5` (check the exact ID in the Bedrock model catalog) |

Notes:
- Opus 5.6 requires 30-day data retention, on Bedrock too. That's fine for public web research. If zero-retention is ever required, use Opus 5.5.
- Use **adaptive thinking** with `effort` set explicitly (high for brief/draft, medium for fact-check, low for extraction). Use **structured outputs** (JSON schema) for every stage output and **prompt caching** for the long, stable system prompt (style guide + content rules + schema).
- SDK: the Anthropic TypeScript SDK's Bedrock client (`@anthropic-ai/bedrock-sdk`), or the AWS SDK `InvokeModel`. The engine needs an AWS region with these models enabled.
- Not available on Bedrock (so not planned): server-side web search/fetch, code execution tool, Message Batches. Our own tools cover the first two.

## 4. Data flow

```
EventBridge ──▶ Step Functions (job) ─┬─▶ λ discover ──▶ search API, GSC, RSS ──▶ Atlas blog_topics
                                      │        (wait: human approves in /admin → task token)
                                      ├─▶ λ research ──▶ AgentCore Browser ──▶ S3 snapshots + factsheet
                                      ├─▶ λ brief ─────▶ Bedrock (Opus)
                                      ├─▶ Runtime draft ▶ Bedrock (Opus) ◀─▶ validator (Code Interpreter)
                                      ├─▶ Runtime visuals ▶ AgentCore Browser ▶ S3 images / image requests
                                      ├─▶ λ checks ────▶ Bedrock (fact-check), similarity, validator
                                      ├─▶ λ open-pr ───▶ GitHub App ▶ PR ▶ GitHub Actions + Vercel preview
                                      └─▶ (wait: image upload / @engine comment / merge → webhook → task token)
GitHub webhook (merge) ──▶ λ close-job ──▶ Atlas (merged, edit %) ──▶ n8n (T7.4 distribution)
```

## 5. Site-side touchpoints (in `innovgeist-rebuild`)

- `/admin` → **Blog** tab: topics, jobs, image requests, upload, cost. Server actions write to Atlas and call an engine webhook (API Gateway → Lambda → `SendTaskSuccess`) to resume a waiting job.
- `POST /api/engine/webhook` is **not** needed on the site. The engine has its own API Gateway endpoint, signed with an HMAC shared secret like the existing n8n webhook.
- Content format changes: see [04](04-content-format.md).

## 6. Security

| Threat | Control |
|---|---|
| Prompt injection from web pages | Fetched text is wrapped as untrusted data with a fixed label. Research/brief stages have **no** write tools. Only `open-pr` writes, and it is plain code (not model-driven) that commits files from the job's S3 draft folder |
| Engine writing outside its lane | Path allowlist enforced in code **and** in CI: a PR labelled `engine` may only change `content/blog/**`, `public/images/blog/<slug>/**`, `public/blog-embeds/<slug>/**`. CI fails otherwise. Branch protection: 1 human approval, no self-merge |
| Leaked secrets | Secrets Manager only, IAM role per stage with least privilege, no secrets in prompts or logs. The browser's demo logins use dedicated demo accounts, never real ones |
| PII in screenshots | Demo data only. Automated redaction + human check on the PR |
| Runaway cost | Per-job token/browser budget checked before every model call. Max open PRs. AWS Budgets alarm. Kill switch: a `ENGINE_ENABLED=false` parameter in SSM Parameter Store, checked at each stage start |
| Scraping etiquette | robots.txt respected. ≤ 1 request/second per domain. Identifies as a generic bot user agent. No login-walled or paywalled content |

## 7. Cost model (fill in after the pilot)

Per post, roughly:

```
model cost   = Σ stages (input_tokens × in_price + output_tokens × out_price)   [cache reads are much cheaper]
browser cost = browser session minutes × AgentCore Browser price
search cost  = searches × search API price
infra        = Lambda + Step Functions + S3 (small) + AgentCore Runtime time
```

The biggest token users are Research (reading 8–15 pages; use the cheap model, send only extracted text) and Draft with its fix loop (cache the system prompt). Measure the 5 pilot posts and set `Max cost per job` from the real numbers. Don't estimate rupees up front.

## 8. Repos

- **Engine code:** a new repo `innovgeist-blog-engine` (TypeScript, AWS CDK for infra). Not a monorepo with the site (decision: no monorepo). It pins the site's schema by cloning the site repo at run time and running its validator. That way the site stays the single source of truth for the content rules.
- **Site repo:** gets the format changes, the admin Blog tab and CI ([07](07-build-plan.md)).
