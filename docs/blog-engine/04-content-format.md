# 04 Content format: what the agent writes into the code

**Principle:** the agent adds *content files and assets*, never page code. A post is one file, `content/blog/<slug>.mdx`, plus its images. Every visual is a **reusable block**: data lives in the frontmatter, and the body places it with a one-line tag. The site's components render it in the site's design. When no block fits, the agent may add a **sandboxed HTML embed** (a self-contained file shown in an iframe). Raw HTML in the post body stays banned.

This keeps the decision D7 format (MDX in the repo, validated at build) and extends `docs/blog-builder.md`. YAML frontmatter is JSON-compatible: the engine builds it as JSON, validates it against the Zod schema, then serialises it as YAML.

## 1. Files the engine may create

```
content/blog/<slug>.mdx                      the post (frontmatter + body)
public/images/blog/<slug>.webp               hero/cover image (optional)
public/images/blog/<slug>/<figure-id>.webp   figures and step screenshots
public/blog-embeds/<slug>/<embed-id>.html    one-off sandboxed visuals (optional)
```
Nothing else. CI enforces this for PRs labelled `engine`.

## 2. Blocks available today (no site change needed)

| Block | Frontmatter | Body tag | Use for |
|---|---|---|---|
| Hero | `hero: {type: image \| bars \| flow \| html}` | (automatic) | Right side of the header |
| Comparison table | `comparisons: [{id, columns, rows, note, sources}]` | `<Comparison id="…"/>` | Tool vs tool, plan vs plan, with a "best" cell |
| Bar chart | `charts: [{id, title, series, groups, note, sources}]` | `<Chart id="…"/>` | Numbers compared across groups |
| Steps | (none) | `<Steps><Step title="…">…</Step></Steps>` | How-to walkthroughs (one-step-at-a-time viewer) |
| Callout | (none) | `<Callout type="note\|warning">…</Callout>` | Short aside or caution |
| Stat | (none) | `<Stat value="…" unit="…" source="n"/>` | A highlighted number, always sourced |
| Source | `sources: [...]` | `<Source id="n"/>` | Citation after every fact |
| Video | `video` | `<Video/>` | YouTube embed + transcript |
| Tool embed | (none) | `<ToolEmbed name="…"/>` | One of our free tools |
| Markdown table | (none) | plain `\| a \| b \|` | Simple tables without "best" logic |
| Code | (none) | fenced ```` ``` ```` blocks | Apps Script / n8n expressions (no syntax highlighting yet, see §5) |
| FAQ | `faqs: [{q, a}]` | (automatic) | 3–8 Q&As, also FAQPage schema |

## 3. New blocks to add to the site (build plan S1–S4)

### 3.1 `figures`: screenshots, photos and diagrams, including image requests

```yaml
figures:
  - id: n8n-whatsapp-node                 # used as <Figure id="n8n-whatsapp-node"/> or <Step figure="…">
    kind: screenshot                       # screenshot | photo | diagram
    status: ready                          # ready | requested
    src: "/images/blog/send-whatsapp-from-n8n/n8n-whatsapp-node.webp"
    alt: "n8n WhatsApp Business Cloud node with the 'Send template' operation selected"
    caption: "The WhatsApp node in our demo n8n workflow."
    credit: "Innovgeist demo, captured 30 Dec 2026"   # or the page's publisher for public pages
    sourceUrl: "https://…"                 # only for public-page screenshots
    width: 1280                            # helps prevent layout shift
    height: 800

  - id: meta-template-approval
    kind: screenshot
    status: requested                      # the agent couldn't get it
    alt: "WhatsApp Manager showing a message template with status Approved"
    caption: "A template after Meta approves it."
    request:
      what: "Screenshot of WhatsApp Manager → Message templates list with at least one template in 'Approved' status."
      why: "Step 3 tells readers what approval looks like; without it they don't know where to check."
      how: "business.facebook.com → WhatsApp Manager → Account tools → Message templates. Use the Innovgeist test WABA."
      size: "Desktop 1280 px wide, crop to the templates table."
      redact: ["phone numbers", "WABA ID", "business name if not Innovgeist"]
      assignee: "design"                   # optional; team member slug
      due: 2027-01-06
```

Rendering:
- `ready`: `<figure>` with `next/image` (lazy, sized), caption + credit, click to enlarge.
- `requested`: on localhost or a preview build, a dashed box showing the `request` text ("Image needed: …"). On production, nothing (and see the validator).

Validator rules:
- every `<Figure id>` and `<Step figure>` must point at an existing figure;
- `ready` needs `src` (file exists, ≤ 300 KB, WebP or AVIF), `alt` and `credit`;
- `requested` needs `request.what/how/redact`;
- **`status: published` is refused while any figure is `requested`** (the reviewer either gets the image or removes the figure);
- `kind: photo` needs a line in `public/images/blog/CREDITS.md`.

### 3.2 `Step` with a figure

```mdx
<Steps>
  <Step title="Add the WhatsApp node" figure="n8n-whatsapp-node">
    In your workflow, add **WhatsApp Business Cloud** and pick **Send template**.
  </Step>
  <Step title="Check the template is approved" figure="meta-template-approval">
    Only approved templates can be sent outside the 24-hour window.<Source id="2"/>
  </Step>
</Steps>
```
`Step` gets one optional attribute, `figure`. The step viewer shows the image beside the text (below it on mobile).

### 3.3 `embeds`: one-off visuals when no block fits

```yaml
embeds:
  - id: message-window
    src: "/blog-embeds/whatsapp-24-hour-window/message-window.html"
    title: "How the 24-hour customer service window opens and closes"   # also the iframe title
    ratio: "16/10"                        # 4/3 | 16/10 | 1/1 | 21/9
    fallback: "A timeline: a customer message opens a 24-hour window; free-form replies are allowed inside it, templates outside it."
    sources: [2]
```
Body: `<Embed id="message-window"/>`.

Rules (same as the existing `hero: {type: html}` rules in `blog-builder.md`):
- one self-contained file: inline CSS/JS, no external requests, ≤ 300 KB;
- rendered in `<iframe sandbox="allow-scripts">` (no same-origin, forms, pop-ups or storage), lazy-loaded;
- uses the site tokens (copy of `src/styles` colours/fonts with system fallbacks), transparent or `#FBFAF8` background;
- stops motion under `prefers-reduced-motion`;
- `fallback` text is rendered for screen readers and no-JS, and goes into `llms-full.txt`;
- any number shown inside needs `sources`.

The validator checks the file exists, its size, that it makes no `http(s)://` requests (static scan), and that it has a `<title>`.

### 3.4 Chart kinds (optional, later)

`charts[].kind: bar` (default, exists) | `line` (for trends over time). Add `line` only when a real post needs it. Until then the agent uses bars or an embed.

## 4. How new block types get added

The agent can't change site code. When the brief needs a visual that no block or embed handles well, the job records a **component request** (name, purpose, example data, which post needs it) shown in the admin Blog tab. Meanwhile the post uses an embed or a table. If the same request comes up 3+ times, it's worth building as a real component: one site PR by a developer (schema + component + validator + `ALLOWED_COMPONENTS` + `blog-builder.md` update). After that the engine's style guide lists it and the agent starts using it.

## 5. Gaps found in the current site (fixed in the build plan)

| Gap | Fix |
|---|---|
| No `Figure` / `Embed` components, no `figure` on `Step` | S1–S3 |
| No placeholder for missing images in review | S1 |
| No syntax highlighting for code blocks | S5: build-time highlighting (e.g. a rehype plugin with zero client JS); keep within the JS budget |
| No CI on PRs (`.github/` doesn't exist) | S6 |
| Admin "Blog" tab is "later" | S7 |
| `draftedBy` (content-model §9) not in the blog Zod schema yet | S1: add `draftedBy: "engine" \| "human"` (optional) + `engineJob` (string, optional) |

## 6. Full example (abbreviated)

```mdx
---
title: "How do you send WhatsApp template messages from n8n?"
seoTitle: "Send WhatsApp Templates from n8n (Step by Step, 2027)"
description: "Set up the WhatsApp Business Cloud node in n8n, get a template approved and send it to opted-in contacts, with screenshots of each step."
primaryKeyword: "send whatsapp template from n8n"
secondaryKeywords: ["n8n whatsapp node", "whatsapp business cloud api n8n"]
answer: "…40–60 words from the fact sheet…"
markets: [ae, in, uk]
published: 2027-01-08
updated: 2027-01-08
reviewEvery: 90d
status: review
postType: guide
moneyPage: whatsapp-automation
author: rahul-gupta
draftedBy: engine
engineJob: "job_2027-01-05_send-whatsapp-template-n8n"
tags: { industry: [], useCase: [whatsapp-automation], tool: [n8n, whatsapp] }
hero: { type: flow }
figures: [ … as in §3.1 … ]
embeds: [ … as in §3.3 … ]
comparisons: [ … ]
faqs: [ … ]
sources:
  - { title: "WhatsApp Business Cloud node", url: "https://docs.n8n.io/…", publisher: "n8n Docs", date: "2027-01-05" }
  - { title: "Message templates", url: "https://developers.facebook.com/docs/whatsapp/…", publisher: "Meta for Developers", date: "2027-01-05" }
---

## What you need before you start
…<Source id="2"/>

## How do you connect n8n to WhatsApp?
<Steps>
  <Step title="Add the WhatsApp node" figure="n8n-whatsapp-node">…</Step>
  <Step title="Check the template is approved" figure="meta-template-approval">…</Step>
</Steps>

## When can you send a template vs a normal reply?
<Embed id="message-window"/>
```
