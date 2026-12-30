# 07 Build plan: what needs to be done

Order matters: the site has to accept the engine's output before the engine exists. Work one task at a time. Each task gets Rahul's check before the next starts. Nothing here is started.

Status: ⬜ todo · 🟨 doing · ✅ done · ⏸ blocked

## Phase 0: Decisions (Rahul)

| ID | Decision | Default if no answer | Status |
|---|---|---|---|
| D0.1 | AWS account + region with Claude Opus 5.6 and Haiku 5.5 enabled in Bedrock | Pick the region that has both. Request model access in the console | ⬜ |
| D0.2 | Monthly engine budget | Set after the pilot measures cost. Pilot capped by Rahul | ⬜ |
| D0.3 | Search API | SerpAPI (already in T7.2) + one fallback | ⬜ |
| D0.4 | Job state store | MongoDB Atlas (`blog_jobs`, `blog_topics`) | ⬜ |
| D0.5 | Reviewers/authors list | Needs T0.4 team facts | ⬜ |
| D0.6 | Demo environments + accounts the engine may screenshot | n8n on the VM (T7.1), a demo Google account, the WhatsApp test number | ⬜ |
| D0.7 | Approve this doc set (PRD, process, architecture, format) | Required before any build | ⬜ |

## Phase S: Site changes in `innovgeist-rebuild`

| ID | Task | Done when | Status |
|---|---|---|---|
| S1 | **Figures block**: `figures` in the blog Zod schema (`src/content/schema.ts`), `<Figure id>` component, review-mode placeholder for `requested`, validator rules (file exists, ≤ 300 KB, alt, credit; no `published` with open requests); add `draftedBy`, `engineJob` fields | `content:check` passes on a fixture post with one ready and one requested figure; fails if that post is set to `published`; `content:selftest` extended | ⬜ |
| S2 | **Embeds block**: `embeds` schema, `<Embed id>` sandboxed lazy iframe with `fallback` text, validator (exists, ≤ 300 KB, no external requests, has `<title>`); reuse the html-hero rules | Fixture embed renders in the iframe; bad embed fails the check | ⬜ |
| S3 | **`figure` on `Step`**: StepsViewer shows the image beside/below the step | Fixture how-to shows images per step; reduced motion respected | ⬜ |
| S4 | `ALLOWED_COMPONENTS` + `docs/blog-builder.md` updated for Figure, Embed, Step figure | Docs match the code | ⬜ |
| S5 | Code-block highlighting at build time (no client JS) | Fenced code renders highlighted; JS budget check still passes | ⬜ |
| S6 | **CI**: `.github/workflows/content.yml` runs `npm ci`, `content:check`, `typecheck`, `lint`, `build` on PRs; path-allowlist job for PRs labelled `engine`; branch protection (1 approval) | A PR touching `src/` with the `engine` label fails | ⬜ |
| S7 | **Admin Blog tab**: Topics (approve/reject/edit/assign), Jobs (stage, links, cost), Image requests (upload → S3/branch + resume webhook), Needs-input cards | Rahul can approve a fake topic and upload a fake image against a fake job | ⬜ |
| S8 | Response headers (`next.config.ts`): serve `public/blog-embeds/**` with a strict CSP (no network, no framing by other sites) | Header check on preview | ⬜ |

Rules as usual: build + typecheck + lint, then hand over; Rahul tests. No `next build` while `next dev` runs.

## Phase E: Engine (`innovgeist-blog-engine`, new repo)

| ID | Task | Done when | Status |
|---|---|---|---|
| E1 | Repo + AWS CDK skeleton: S3 bucket, Secrets, IAM roles per stage, Step Functions state machine with stub stages, EventBridge schedules (disabled), kill switch parameter, AWS Budgets alarm | `cdk deploy` creates everything; a stub job runs end to end and writes a job record | ⬜ |
| E2 | Shared libs: Bedrock Claude client (config models, adaptive thinking, structured outputs, caching, stop-reason handling, budget middleware, cost logging); job store client; S3 helpers | Unit-level checks by Rahul on a sample call; cost appears on the job | ⬜ |
| E3 | Tools: `web_search` (provider adapter), `fetch_page_text`, `browse` + `screenshot` (AgentCore Browser), `save_snapshot`, `list_site_content`, `get_money_page`, `gsc_query` | Each tool callable alone with a sample input; robots.txt respected | ⬜ |
| E4 | `run_validator` tool: shallow clone of the site repo + `content:check` in Code Interpreter / container | Returns the same errors as running it locally | ⬜ |
| E5 | Stage **research** → FactSheet + CompetitorMap | One real topic → fact sheet Rahul spot-checks | ⬜ |
| E6 | Stage **brief** | Brief for the same topic, reviewed | ⬜ |
| E7 | Stage **draft** with the validator fix loop | Draft passes `content:check` | ⬜ |
| E8 | Stage **visuals**: public screenshots, demo login + step screenshots, redaction, optimisation, embeds, image requests | Same topic gets ≥ 1 captured figure and ≥ 1 request | ⬜ |
| E9 | Stage **checks**: fact-check, originality, images, keyword clash | A deliberately copied paragraph and an unsourced number are both caught | ⬜ |
| E10 | Stage **open-pr** (GitHub App, path allowlist, PR template) + notifications | Real PR on a test branch with a Vercel preview | ⬜ |
| E11 | **Resume loop**: image upload / `@engine` comment / merge webhooks → task token; revise stage | Uploading an image updates the PR within minutes | ⬜ |
| E12 | Stage **discover** + scoring + proposals into the admin panel | First 10 proposals appear; filters drop duplicates | ⬜ |
| E13 | **Refresh mode** | Refresh PR for one existing post with a "what changed" table | ⬜ |
| E14 | Style guide + prompts versioned; regression set of 5 topics | Re-run script compares outputs + scores | ⬜ |

## Phase P: Pilot (5 posts, then stop)

| ID | Task | Done when | Status |
|---|---|---|---|
| P1 | Rahul picks 5 topics (comparison, pricing, how-to with screenshots, news, industry guide) | Approved in the admin panel | ⬜ |
| P2 | Run all 5 to PR; team handles image requests; Rahul reviews | 5 PRs reviewed | ⬜ |
| P3 | Pilot report: first-pass validator rate, errors found, edit %, rating, cost and time per post, what to change | `docs/blog-engine/pilot-report.md` | ⬜ |
| P4 | Go/no-go on the weekly schedule; set the per-job cost cap and weekly cap | Rahul's decision recorded here | ⬜ |

## Phase R: Run

| ID | Task | Status |
|---|---|---|
| R1 | Turn on weekly discovery + new-post jobs at the agreed cap | ⬜ |
| R2 | Turn on refresh (weekly due list + monthly GSC) | ⬜ |
| R3 | Hand merges to n8n distribution (T7.4) | ⬜ |
| R4 | Monthly: metrics from the PRD §3 into the T9.1 report; tune prompts and scoring | ⬜ |

## Dependencies outside this plan

- T0.4 brand facts (authors) → D0.5
- T7.1 VM with n8n → demo environment for screenshots (D0.6) and distribution (R3)
- T4.8 launch → posts only go live after the new site launches. Until then PRs merge to the `redesign` branch.
