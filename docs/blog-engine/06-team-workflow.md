# 06 Team workflow: what people do

The engine does the reading and the first draft. People do four things: **pick topics, supply images it can't get, review, and merge.** Target: ≤ 30 minutes of team time per post.

## 1. Roles

| Role | Who | Does |
|---|---|---|
| Content lead | Rahul (for now) | Approves topics, sets priority and weekly cap, final merge, owns the budget |
| Reviewer / author | Named team member (D5) | Reviews the PR, edits, becomes `author` on the post |
| Image owner | Design/ops team member | Fulfils image requests within the due date |

## 2. Weekly rhythm

| When | What | Where |
|---|---|---|
| Monday | Discovery posts ≤ 10 topic proposals. Content lead approves 2–3, assigns reviewers | `/admin` → Blog → Topics |
| Mon–Wed | The engine drafts. PRs open with image requests | GitHub + email |
| Within 3 days of a request | Image owner uploads the requested images | `/admin` → Blog → Image requests (or commit to the PR) |
| Within 5 days of PR open | Reviewer reviews and merges | GitHub PR + Vercel preview |
| Friday | Digest email: open PRs, overdue requests, merged this week, cost this week | Email |

## 3. Approving a topic

Check in the proposal card:
- [ ] Does it clearly serve the linked money page? Would a buyer searching this become a lead?
- [ ] Do we have a real first-hand angle (template, workflow, test, worked example)?
- [ ] Is it allowed? (no AnalyticsLiv, no UAE-financial WhatsApp, no cold-WhatsApp tooling)
- [ ] Edit the title, angle or keyword if needed, assign a reviewer and set priority.

## 4. Fulfilling an image request

1. Open the request: it says what to show, why, how to get there, size and what to redact.
2. Use **test/demo accounts only**. Never a client's account or real customer data.
3. Capture at the requested size and crop. Redact what's listed (blur, not a black bar).
4. Upload in the admin panel against the request. Or commit it to the PR branch at `public/images/blog/<slug>/<figure-id>.png|webp`. The engine converts it, flips the figure to `ready`, re-runs checks and pushes.
5. If it can't be done (no access, doesn't exist), mark the request "can't do" with a reason. The engine removes or replaces the figure.

For photos: only a real free-licence photo (Unsplash/Pexels/Wikimedia with a compatible licence), or our own. Add the credit line to `public/images/blog/CREDITS.md`.

## 5. Reviewing the PR

Open the Vercel preview link from the PR, then go through:

**Truth**
- [ ] Spot-check 3+ numbers against their source links (the PR lists the snapshot for each).
- [ ] No claim about our experience, clients or results that isn't true and published.
- [ ] Prices and policies are current (check the date in the source list).

**Value**
- [ ] The answer box actually answers the title question in 40–60 words.
- [ ] The post has something the top results don't (the "gaps" in the PR summary).
- [ ] It reads like us: plain, specific, no filler. Cut anything generic.

**Originality**
- [ ] No paragraph reads like a reworded competitor paragraph (the PR shows the highest similarity scores).

**Visuals and links**
- [ ] Every image is ours or properly credited, with no personal data visible.
- [ ] Tables and charts make sense on a phone.
- [ ] Links to the money page and related posts are right.

**Finish**
- [ ] Make your edits directly in the PR (they're final; the engine won't overwrite them).
- [ ] Or comment `@engine <instruction>` for bigger changes.
- [ ] When no image requests are open: set `status: published` (or comment `@engine ready`), approve and merge.

## 6. PR body template (written by the engine)

```
## Blog: <title>
Money page: /use-cases/<slug> · Keyword: "<primary>" · Type: guide · Markets: ae, in, uk
Reviewer: @<name> · Job: <jobId> · Cost: <amount> · Prompt version: <v>

### What this post adds (gaps vs top results)
- …

### Checks
- Validator: ✅ · Fact-check: ✅ 23/23 claims matched · Originality: ✅ max shared run 7 words, max similarity 0.81
- Images: 4 ready, 1 requested

### Image requests
- [ ] meta-template-approval: WhatsApp Manager templates list (due 6 Jan) · how-to in the figure's `request`

### Sources (snapshot links)
1. n8n Docs: WhatsApp Business Cloud node (checked 5 Jan) · snapshot
2. …

### Review checklist
(the list from docs/blog-engine/06-team-workflow.md §5)
```

## 7. When the engine asks for help (`needs_input`)

You get an email and an admin card saying why: a fact conflict between official sources, a failed originality rewrite, a budget cap hit, or too few sources. Answer in the card (pick a source, raise the cap, drop the section, or abandon the job). The job resumes from that stage.
