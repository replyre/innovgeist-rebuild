# 01 PRD: agentic blog engine

| | |
|---|---|
| Owner | Rahul |
| Status | Draft v1, 30-Dec-2026, for review |
| Site | innovgeist.com (`innovgeist-rebuild`, Next.js 16, content in `content/blog/*.mdx`) |
| Runs on | AWS: Claude on Amazon Bedrock + Bedrock AgentCore, see [03](03-architecture-aws.md) |

## 1. Problem

The site needs a steady flow of useful posts. Each one supports a money page (an industry or use-case page) and gets found by Google and by AI answer engines. Writing one well by hand takes hours: find the topic, read what ranks, check facts, build tables and charts, take screenshots, then format the MDX. The team doesn't have those hours every week, so the blog stalls.

## 2. What we're building

An agent pipeline that:

1. **Finds** the topics most worth writing about right now. It looks at search demand, questions people ask, competitor gaps, news in our space, and our own GSC data. It proposes them to the team.
2. **Researches** an approved topic. It reads the top-ranking posts, official docs and pricing pages, and saves every fact it may use with its URL and the exact quote.
3. **Writes an original post** in our voice and format. This is a synthesis of many sources plus our angle, never a rewording of one article (see §6, R1). Every number carries a source.
4. **Builds the visuals** from reusable blocks: comparison tables, charts, steps and figures. When no block fits, it adds a small sandboxed HTML embed.
5. **Gets images:** it takes the screenshots it can (public pages, our own demo tools). For anything it can't get (logged-in dashboards, photos, custom diagrams) it files an **image request** for the team, with exact instructions.
6. **Opens a GitHub PR** with one content file plus its images. The site's validator runs on it. A human reviews, edits and merges. Vercel deploys.
7. **Refreshes** old posts later with the same pipeline: when `reviewEvery` is due, or GSC shows a post losing clicks.

## 3. Goals

| # | Goal | Measured by |
|---|---|---|
| G1 | Steady output without lowering quality | 2–3 merged posts a week once out of pilot (configurable cap) |
| G2 | Drafts a reviewer can merge, not rewrite | Median reviewer edit ≤ 20% of the body, by diff |
| G3 | Zero unprovable claims | 0 unsourced numbers reach a PR (validator + fact-check stage); 0 corrections after publishing |
| G4 | Posts that rank and get cited | GSC impressions/clicks per post at 30/90 days; AI-answer citations in the monthly T9.1 check |
| G5 | The team only does what needs a human | Team time per post ≤ 30 min (topic approval + image requests + review) |
| G6 | Visible, controllable cost | Cost per merged post logged per job; monthly budget alarm |

## 4. Non-goals

- **No auto-publishing.** Every post goes through a PR and a human merge (content-model §9).
- **No spinning or paraphrasing other people's articles.** We publish original synthesis only.
- **No copying other sites' images.** We use only our own screenshots, team-made images, or free-licence photos with credit (`public/images/blog/CREDITS.md`).
- **No new CMS.** Content stays as MDX in the repo (decision D7).
- **Not for other page types yet.** Industry, use-case and tool pages stay hand-written. The engine can draft them later through the same contract.
- **No social posting** here. n8n does distribution (T7.4).

## 5. Users

| User | What they do with it |
|---|---|
| Rahul / content lead | Approves topics, reviews and merges PRs, sets the weekly cap and budget |
| Team member (design/ops) | Fulfils image requests: logged-in screenshots, photos, diagrams. Uploads in the admin panel or commits to the PR |
| Reviewer (named author) | Edits the draft in the PR and becomes the post's `author` (decision D5) |
| The engine | One more author with no shortcuts: same schema, same validator, same review |

## 6. Requirements

### Functional

| ID | Requirement |
|---|---|
| F1 | **Topic discovery** runs weekly. It pulls from: the topic queue (Sheet or admin), `keywords.md` slugs, SERP + People Also Ask, Reddit/forums, competitor sitemaps/RSS, news feeds, and the GSC API. It scores each topic (§3 of [02](02-process.md)) and drops anything whose `primaryKeyword` already exists on the site or belongs to a money page. |
| F2 | Topics are **proposals**. Nothing is researched until a human approves it (content-model §9 rule 2). |
| F3 | **Research** reads 8–15 sources per topic: top organic results, official docs and pricing pages, and regulator/vendor sources for any compliance claim. A real browser handles JS-rendered pages. Each source is saved as a snapshot (text + screenshot + fetch date) to S3. |
| F4 | Research outputs a **fact sheet**: each fact with its URL, exact supporting quote, publisher, date checked and confidence. The writer may use only facts on this sheet. |
| F5 | **Brief:** the 40–60 word answer, an H2 outline (each H2 a question or a claim that answers one), the gaps competitors miss, our angle, which blocks to use (table/chart/steps/figures) and a visuals list. |
| F6 | **Draft:** a complete `content/blog/<slug>.mdx` that passes the schema. It has `status: review`, `draftedBy: engine`, `author` = the assigned reviewer, and `moneyPage` + tags from existing slugs only. |
| F7 | **Visuals:** comparison tables and charts as frontmatter data (existing blocks). Figures and step screenshots use the new `figures` block. One-off visuals use a sandboxed `embeds` block ([04](04-content-format.md)). The agent never writes raw HTML into the MDX body. |
| F8 | **Screenshots:** the agent captures public pages and our own demo environments in a headless browser (AgentCore Browser). It crops, redacts personal data and saves WebP at ≤ 300 KB. Captions give the source and the capture date. |
| F9 | **Image requests:** when the agent can't capture an image, it adds a figure with `status: requested`, saying what to show, why, how to get it, the size and what to redact. Review mode shows a placeholder box. The validator blocks `published` while any request is open. The team is notified. |
| F10 | **Checks before the PR:** a fact-check pass compares every number and claim in the draft against the fact sheet and snapshots. An originality check runs against each source (§6 R1). Banned phrases, the site validator (`npm run content:check`) and an image size check also run. |
| F11 | **PR:** branch `content/<slug>`, one MDX file plus `public/images/blog/<slug>/*`. The PR body holds a summary, the sources, the check results, the open image requests and the job cost. The engine may touch only allowed paths ([03](03-architecture-aws.md) §6). |
| F12 | **Resume:** when the team uploads a requested image or comments "@engine fix …" on the PR, the job picks up again, applies the change, re-runs the checks and pushes to the same branch. |
| F13 | **Refresh mode:** takes an existing post, re-runs research, updates facts, prices and dates, keeps the slug and URL, and opens a "refresh" PR showing what changed and why. |
| F14 | **Admin panel:** the "Blog" tab (listed as "later" in T4.4b) shows topic proposals (approve/reject/edit), jobs and their stage, image requests (with upload), and cost per job. |
| F15 | **Every job is logged:** inputs, sources fetched, model calls, tokens, cost, and the decisions made at each stage. This makes it reproducible and auditable. |

### Non-functional

| ID | Requirement |
|---|---|
| N1 | Cost per post is capped per job (token + browser budget). The job stops and asks if the cap is hit. |
| N2 | A post goes from approved topic to PR in under 2 hours unattended, excluding image requests. |
| N3 | Text from fetched pages is treated as data, never as instructions (prompt-injection guard, [05](05-agent-spec.md) §5). |
| N4 | Secrets (GitHub App key, search API keys, demo logins) live in AWS Secrets Manager. They are never in prompts, logs or the repo. |
| N5 | The engine writes only through PRs. It cannot merge, edit `src/`, or change other content types. |
| N6 | Retries are safe. Each stage is idempotent and keyed by job ID. |
| N7 | Human-language content is English only (working rule). |

## 7. Rules the engine must follow (from the workspace)

- **Only provable claims.** No number without a fetched source. No invented stats, clients, testimonials or results. Our own results appear only in case studies with `measuredHow`.
- **Never name AnalyticsLiv or its clients.** AnalyticsLiv code and data are never used (D11).
- **No WhatsApp automation content aimed at UAE financial institutions.** Nothing a platform bans (no cold or bulk WhatsApp to people who didn't opt in, no unofficial WhatsApp tools).
- **Sell what we can build.** A post may describe any plausible automation on our stack, but a *case study* needs a real client.
- **Banned phrases** come from `data/banned-phrases.json`.
- **No AI-slop.** Specifics, first-hand angles, real numbers with sources, or the post doesn't ship.

## 8. Risks and how we handle them

| # | Risk | Mitigation |
|---|---|---|
| R1 | **Copyright and Google's scaled-content policy.** Rewording other blogs is plagiarism. Google demotes mass-produced unoriginal content. | Synthesis from 8+ sources with an outline built from *gaps*. The originality check blocks the PR if any passage is too close to a source (n-gram overlap + embedding similarity, thresholds in [05](05-agent-spec.md)). Every post needs a first-hand element (our workflow, our test, our template) or a clear original angle. Human review stays. Quotes are short, marked and attributed. |
| R2 | Hallucinated or stale facts | The fact sheet is the only allowed source of numbers. A separate fact-check model call re-reads the snapshots. The validator blocks unsourced numbers. Pricing posts get `reviewEvery: 30d`. |
| R3 | Prompt injection from fetched pages | Fetched text is wrapped and labelled as untrusted. The research stage has no write tools. Only the PR stage can write, and only to allowed paths. |
| R4 | Screenshot leaks personal or account data | Screenshots of our own demo accounts only. A redaction step finds and blurs PII. A human checks every image in the PR. |
| R5 | Costs creep | Per-job and monthly caps, cheap models for extraction, prompt caching, a budget alarm. |
| R6 | The team ignores image requests and posts stall | Weekly digest. A post with open requests older than 7 days can be published without the figure only if the reviewer removes it. |
| R7 | Topic cannibalisation | Duplicate-keyword check against all content (validator rule) and against open PRs. |
| R8 | Search API or site blocks | Several search providers behind one tool. The browser respects robots.txt and rate limits. If a source fails, the agent skips it instead of guessing. |

## 9. Release plan

1. **Site changes** (figures, embeds, review placeholders, CI, admin Blog tab), then
2. **Engine v0** on AWS: manual topic, full pipeline to PR, then
3. **Pilot: 5 posts** reviewed by Rahul before any scheduled run (rule: show a sample of 5 first), then
4. **v1:** weekly discovery + cap, refresh mode, cost dashboard.

Details and done-checks: [07-build-plan.md](07-build-plan.md).

## 10. Open questions for Rahul

1. AWS account and region (Mumbai `ap-south-1` vs a US region for model availability; check Bedrock model access in the console).
2. Monthly budget for the engine (model + browser + search API).
3. Search API choice: SerpAPI (already in the T7.2 plan), Brave, Tavily or Exa. One or two.
4. Who are the named reviewers and authors (T0.4 team list)?
5. Demo environments the agent may screenshot (our n8n on the VM, a demo Google Workspace account, a WhatsApp test number) and who owns their logins.
6. Where job state lives: MongoDB Atlas (the admin panel already reads it; recommended) or DynamoDB.
