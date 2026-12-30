# 02 Process: from topic to published post

One job = one post. Every job moves through the stages below. Each stage is a separate step in the pipeline (Step Functions, [03](03-architecture-aws.md)). It reads the job record, does one thing and writes back. A failed stage retries alone and doesn't restart the job.

```
 ┌──────────────┐   ┌─────────────┐   ┌──────────┐   ┌─────────┐   ┌────────┐
 │ 0 Discover   │──▶│ HUMAN:      │──▶│ 1 Research│──▶│ 2 Brief │──▶│ 3 Draft│
 │ (weekly)     │   │ approve     │   └──────────┘   └─────────┘   └────────┘
 └──────────────┘   │ topic       │                                     │
                    └─────────────┘                                     ▼
 ┌──────────────┐   ┌─────────────┐   ┌──────────┐   ┌────────────────────────┐
 │ 8 Distribute │◀──│ HUMAN:      │◀──│ 6 Open PR│◀──│ 4 Visuals → 5 Checks   │
 │ + 9 Refresh  │   │ review/merge│   └──────────┘   │ (screenshots, requests,│
 └──────────────┘   └─────────────┘        ▲         │ fact-check, originality│
                          │                │         │ validator)             │
                          ▼                │         └────────────────────────┘
                    ┌─────────────┐        │
                    │ 7 HUMAN:    │────────┘ (engine resumes, re-checks, pushes)
                    │ images /    │
                    │ "@engine"   │
                    └─────────────┘
```

## Job states

| State | Meaning | Who moves it on |
|---|---|---|
| `proposed` | Topic found, waiting for a human | Team: approve / reject / edit |
| `approved` | Topic accepted, reviewer assigned | Engine starts research |
| `researching` → `briefing` → `drafting` → `visuals` → `checking` | Engine working | Engine |
| `needs_input` | Blocked on a person: a budget cap, a failed check it can't fix, or a source conflict | Team answers in the admin panel |
| `pr_open` | PR exists. It may have open image requests | Team: images, comments, review |
| `waiting_images` | PR open, image requests not fulfilled | Team uploads; engine resumes |
| `merged` | Human merged; post live after Vercel deploy | n8n distribution |
| `rejected` / `abandoned` | Dropped, with a reason recorded (feeds discovery so it isn't proposed again) | |

## Stage 0: Discover (weekly, plus on demand)

**Input:** the topic queue (manual ideas from the team), `docs/keywords.md` slugs and money pages, existing `content/**` (titles, keywords), GSC data.

**Signals pulled:**
- SERP + People Also Ask for our seed keywords per market (ae, in, uk, ca, us), via the search API.
- Reddit / forum threads where our buyers ask questions (clinic owners, real-estate brokers, salon owners, schools, SMB ops).
- Competitor sitemaps and RSS: what's new, what ranks, what's thin.
- News in our space: WhatsApp Business API pricing and policy changes, n8n/Zapier/Make releases, Google Workspace changes, UAE/India regulation. These become `postType: news` posts.
- GSC: queries where we get impressions but no page answers them well.

**Scoring (0–100, written down so it can be tuned):**

| Factor | Weight | How |
|---|---|---|
| Money-page fit | 30 | Maps clearly to one `moneyPage` (industry or use case). No fit → dropped |
| Demand | 20 | Search volume / PAA presence / thread count, per market (UAE counts more: `competitors.md` §4) |
| Gap | 20 | Top results are thin, outdated or don't answer the question directly |
| We can add something first-hand | 15 | We have a template, workflow, tool or test to show. If not, it needs a clear original angle |
| Freshness / news | 10 | A recent change makes current posts wrong |
| Effort | 5 | Fewer image requests and fewer logged-in screenshots score higher |

**Hard filters:** the `primaryKeyword` is already used on the site or in an open PR; the topic is a money page's own keyword; the topic is banned by the working rules (UAE financial WhatsApp, cold WhatsApp tools, anything about AnalyticsLiv).

**Output:** up to 10 proposals a week in the admin "Blog" tab. Each has a working title, primary + secondary keywords, money page, post type, score breakdown, top 5 competing URLs, our first-hand angle, an estimate of the images needed, and an estimated cost.

**Human gate:** the team approves (optionally editing the title, angle or keyword), assigns a reviewer and sets priority. Approved jobs run in priority order, up to the weekly cap.

## Stage 1: Research

1. Search the primary + secondary keywords (per market) and take the top organic results. Add official sources: vendor docs, pricing pages, regulator pages.
2. Open each URL in the browser tool: rendered text, a full-page screenshot, the fetch time and the HTTP status. Save the snapshot to S3 (`research/<jobId>/<n>.json|png`). Respect robots.txt and skip paywalled or blocked pages.
3. Extract **facts** (Haiku-class model, cheap): each claim with its exact quote, URL, publisher, date checked and a type (price, limit, policy, stat, how-to step). Conflicting facts from different sources are both kept and flagged.
4. Extract **structure** from competitors: their H2s, what they cover, what they miss, which questions go unanswered. This feeds the gaps, never our wording.
5. Collect the PAA questions and forum questions as FAQ candidates.

**Output:** `factsheet.json` + `competitor-map.json` in S3, linked from the job.
**Stops for a human if:** fewer than 3 usable sources, or a key fact conflicts between official sources.

## Stage 2: Brief

The planner model (Opus-class) writes `brief.json`:
- `answer`: 40–60 words, built only from fact-sheet facts.
- Outline: 5–9 H2s, each a question or a claim that answers one. Key sections are tagged with the facts they will use.
- `gaps`: what we cover that the top results don't.
- `angle`: our first-hand element (template, workflow, screenshot walk-through, cost worked example).
- Blocks to use: which comparison tables (rows/columns from facts), which charts (series from facts), whether it's a how-to with `Steps`, and the figure list (each `capture` or `request`, see Stage 4).
- FAQs (3–8) from PAA and forums.
- Metadata: `seoTitle`, `description`, tags (existing slugs only), `moneyPage`, `postType`, `reviewEvery`.

Optional human gate (off by default, can be switched on per job): approve the brief before drafting.

## Stage 3: Draft

The writer model (Opus-class) writes the full `content/blog/<slug>.mdx`:
- frontmatter per `docs/blog-builder.md` + the new `figures`/`embeds` blocks ([04](04-content-format.md));
- the body in our voice: short sentences, specifics, no hype, English;
- `<Source id="n"/>` after every number or fact. Sources are numbered from the fact sheet entries actually used;
- `<Comparison id>`, `<Chart id>`, `<Figure id>`, `<Steps>`/`<Step figure>`, `<Callout>` and `<Embed id>` only (allowed list);
- no closing CTA (the template adds it from `moneyPage`);
- 1,200–2,500 words (content-model blog rule).

## Stage 4: Visuals

For each figure in the brief:

| Kind | What the engine does |
|---|---|
| **Public page screenshot** (pricing page, docs page, a public UI) | Opens it in the browser at a set viewport (1280×800 desktop, or 390×844 mobile when relevant). Waits for render, hides cookie banners, crops to the region named in the brief and highlights it if asked. Saves WebP ≤ 300 KB. Caption: "Source: <publisher>, captured <date>" |
| **Our own demo tool** (n8n on our VM, demo Google Sheet, Apps Script template, our free tools) | Logs in with demo credentials from Secrets Manager. Builds or opens the workflow/sheet the post describes, then takes step-by-step screenshots. Redacts emails, phone numbers, keys and IDs (detect, then blur) |
| **Chart / table** | No image. Data goes in frontmatter `charts` / `comparisons` and the site renders it |
| **Diagram the components can't express** | Writes a small sandboxed HTML file in `public/blog-embeds/<slug>/` using site tokens (≤ 300 KB, reduced-motion safe) and adds it as an `embeds` entry |
| **Can't get it** (logged-in third-party dashboard such as Meta Business Manager or WhatsApp Manager, anything behind 2FA, real photos, a client's screen, a designed illustration) | Adds a figure with `status: requested` and a full request: what to show, why it matters in the post, step-by-step how to get it, size and crop, what to redact, the deadline. The post still drafts around it |

Never: images from other blogs, stock photos without a licence, AI-generated images presented as screenshots, screenshots showing real customer data.

## Stage 5: Checks (all must pass before the PR)

| Check | Fails when |
|---|---|
| **Fact check** (separate model call that didn't write the draft) | A number or factual sentence has no matching fact-sheet entry, or the quote doesn't support it. Fixable items go back to Draft once; then `needs_input` |
| **Originality** | Any passage is too close to a source: long shared word runs or high embedding similarity per paragraph ([05](05-agent-spec.md) §4). The engine rewrites the paragraph once; if it still fails, `needs_input` |
| **Site validator** | `npm run content:check` on a checkout of the repo with the new file fails. Errors go back to the writer automatically, up to 2 rounds |
| **Images** | A file is missing, over 300 KB or has no `alt`. Redaction confidence is low (the image is flagged for the human, not dropped) |
| **Keyword clash** | The primary keyword is used by another open PR |
| **Budget** | The job cost exceeds its cap → `needs_input` |

## Stage 6: Open the PR

- Branch `content/<slug>` from the default content branch. Commit only `content/blog/<slug>.mdx`, `public/images/blog/<slug>/**` and `public/blog-embeds/<slug>/**`.
- PR title: `Blog: <title>`. Labels: `engine`, `blog`, `needs-images` if any requests are open.
- PR body (template in [06](06-team-workflow.md)): summary, money page, keyword, sources list with snapshot links, check results, open image requests as a checklist, cost, and a review checklist.
- Notify: admin panel + email to the reviewer (Resend, already in the stack).
- CI on the PR runs `content:check`, typecheck and build, plus a Vercel preview for reviewing the post in context.

## Stage 7: Team input (loop)

- **Image upload:** in the admin panel (Blog → request → upload) or by committing to the PR branch at the requested path. The engine resumes (webhook → Step Functions task token). It converts and compresses the image, flips the figure to `status: ready`, re-runs the checks and pushes.
- **PR comment `@engine <instruction>`** (e.g. "@engine shorten section 3", "@engine add a row for Pabbly"): the engine applies it, re-runs the checks and pushes. Facts still have to come from research. A new fact triggers a mini research step.
- **Human edits** in the PR are final. The engine never overwrites a human commit, only appends.

## Stage 8: Review, merge, distribute

- The reviewer goes through the checklist in [06](06-team-workflow.md), edits, sets `status: published` (or the engine does it on an `@engine ready` comment once no image requests are open) and merges.
- Vercel deploys. n8n (T7.4) pings IndexNow and the sitemap and drafts social posts into the review sheet.
- The job records the merged diff size (human edit %) for the metrics.

## Stage 9: Refresh (scheduled)

- Weekly: posts whose `updated + reviewEvery` has passed. Monthly: GSC posts losing clicks, or stuck at positions 8–20.
- The same pipeline runs in `refresh` mode: re-research, diff facts against the current file, update numbers, dates, sources, tables and screenshots, add newly asked questions. Slug and URL never change.
- The PR shows a "What changed and why" table. `updated` is bumped only if the content really changed.

## Cadence and caps (defaults, set in config)

| Setting | Default |
|---|---|
| Discovery run | Monday 06:00 IST |
| Proposals per week | 10 |
| New-post jobs per week | 3 (pilot: 5 total, then stop for review) |
| Refresh jobs per week | 2 |
| Max cost per job | set after the pilot measures real cost |
| Max open engine PRs | 5 (no new drafts while 5 are unreviewed) |
