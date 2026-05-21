import { colors } from "@/lib/theme";
import type { PieceShape } from "@/components/shared/PieceBadge";

/* ─── Types ─── */

export interface CaseStudyListItem {
  slug: string;
  stage: string;
  client: string;
  image: string;
  imageBg: string;
  industry: string;
  engagement: string;
  result: {
    label: string;
    value: string;
  };
  piece: PieceShape;
  title: string;
  /* One-line italic hook that opens the right column. */
  summary: string;
  /* Three-beat narrative: where things stood, what we did, what changed. */
  story: {
    context: string;
    approach: string;
    outcome: string;
  };
  color: string;
  available: boolean;
  /* Legacy fields — kept for compatibility with CASE_STUDY_DETAILS entries
   * authored under the old shape. Safe to remove once details are rewritten. */
  context?: string;
  tags?: string[];
}

export type SectionBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "components"; items: { title: string; desc: string }[] };

export interface DetailSection {
  num: string;
  title: string;
  blocks: SectionBlock[];
}

export interface CaseStudyDetailData extends CaseStudyListItem {
  industry: string;
  companyType: string;
  engagementType: string;
  status: string;
  oneLiner: string;
  sections: DetailSection[];
}

/* ─── Listing data ─── */

export const CASE_STUDY_LIST: CaseStudyListItem[] = [
  {
    slug: "kull",
    stage: "01",
    client: "Kull",
    image: "/images/clients/Kull.png",
    imageBg: "#FF5F57",
    industry: "Cloud Infrastructure",
    engagement: "Cloud Consolidation",
    result: { label: "Cloud Billing", value: "↓ 40%" },
    piece: "L",
    title: "Consolidating a Fragmented Cloud Stack into One AWS Architecture",
    summary:
      "A stack stitched together from five vendors, brought back into a single architecture without losing a minute of uptime.",
    story: {
      context:
        "Kull's stack had grown across multiple vendors over time — a hosting provider for the frontend, a separate VPS for the backend, Cloudinary for media, and an additional CDN for static assets. Five different invoices, three different deploy pipelines, and incident response that meant pinging the right vendor for the right surface. The team was spending more energy on the seams between platforms than on the product itself.",
      approach:
        "We mapped every request path, every vendor relationship, and every recurring billing line before touching any infrastructure. From there we designed a single AWS architecture that could absorb the entire stack — compute, storage, media, and edge delivery — and staged the migration so that live traffic never noticed the move happening underneath it.",
      outcome:
        "Cloud billing dropped 40% on the first full month post-migration. More importantly, the team now operates from one console, one bill, and one deploy pipeline. The operational drag of maintaining parallel platforms is gone, and the architecture has room to grow without compounding complexity.",
    },
    color: "#FF5F57",
    available: false,
  },
  {
    slug: "juhi-choksi",
    stage: "02",
    client: "Juhi Choksi",
    image: "/images/clients/client-1.png",
    imageBg: "#F59E0B",
    industry: "Consumer Brand",
    engagement: "Brand → Online",
    result: { label: "Offline → Online", value: "Live" },
    piece: "T",
    title: "Taking a Consumer Brand from Offline to a Live Online Storefront",
    summary:
      "An established offline brand with retail traction, taken end-to-end online as one integrated system rather than a bolted-on website.",
    story: {
      context:
        "Juhi Choksi was an established offline consumer brand with strong retail presence, a loyal customer base, and no digital footprint of any kind. No site, no product catalog, no checkout. Multiple previous attempts to go online had stalled at the same point — 'we don't know where to start' — because every conversation framed the move as a website project instead of an operational one.",
      approach:
        "We treated the move online as a system, not a launch. Storefront, fulfillment, payment rails, and inventory logic were designed alongside each other so the digital channel reflected real operational behavior on day one. Visual identity carried over from the offline brand without dilution, while the back-end was built around the way the existing team actually worked.",
      outcome:
        "A live storefront, integrated with the existing offline rhythm. The brand sells online today without the in-store team carrying extra cognitive load, and the digital channel can scale independently of physical operations. The path from idea to first online order took weeks, not quarters.",
    },
    color: colors.ember,
    available: false,
  },
  {
    slug: "entrybridge",
    stage: "03",
    client: "EntryBridge",
    image: "/images/clients/EntryBridge.png",
    imageBg: "#2DD4BF",
    industry: "Real Estate Intelligence",
    engagement: "Lead Intelligence",
    result: { label: "Research Time", value: "Hours → Mins" },
    piece: "S",
    title: "Turning Manual Lead Research into a Sorted, Actionable Queue",
    summary:
      "A real-estate intelligence team trading hours of manual listing research for a prioritized queue that ranks opportunities the moment they appear.",
    story: {
      context:
        "EntryBridge's team was sourcing high-value real-estate leads manually from public Urban Toronto listings. Every morning, researchers spent hours copying details, cross-referencing properties, and ranking which to call first. The signal existed in the data, but it was buried in volume — and by the time the team had triaged it, the most time-sensitive opportunities had already moved.",
      approach:
        "We built a continuous scraper that ingests Urban Toronto listings as they appear, then layered an analysis engine on top that scores each opportunity against the team's actual qualification criteria — neighborhood, price band, listing trajectory, and a handful of contextual signals tuned with the team. The output isn't raw data; it's a sorted queue of opportunities ready to act on.",
      outcome:
        "Research time collapsed from hours to minutes. Mornings now start with the leads worth calling, in priority order — not the leads researchers happened to find first. The pipeline runs by itself, and the team's attention shifted from data collection to the part that actually drives revenue: the conversation.",
    },
    color: colors.accentMuted,
    available: false,
  },
  {
    slug: "gradeguru",
    stage: "04",
    client: "GradeGuru",
    image: "/images/clients/GradeGuru11.png",
    imageBg: "#28C840",
    industry: "Education Technology",
    engagement: "Operational Platform",
    result: { label: "Academic Ops", value: "Unified" },
    piece: "O",
    title: "A Unified Operational Platform for an Education-Focused Startup",
    summary:
      "An education startup whose academic operations lived across spreadsheets and SaaS tools, brought together on a single internal platform built around the way the team actually works.",
    story: {
      context:
        "GradeGuru was running academic operations across spreadsheets, email threads, and three different SaaS tools. Data was inconsistent between systems, ownership was unclear, and every attempt to scale the program scaled the chaos along with it. Reporting was reconstructed by hand each cycle, and the team spent more time reconciling tools than running the program.",
      approach:
        "We didn't replace tools — we replaced the operating model. Designed and built a unified internal platform that handles academic workflows, student data, reporting, and role-based ownership in one place. Data integrity is enforced at the system level rather than relying on convention, and the interface was built around the actual operational motion of the team rather than generic templates.",
      outcome:
        "Academic operations are unified on one system. Data flows through a single source of truth, ownership is explicit at every stage, and reporting is generated by the platform rather than reconstructed by people. The architecture was designed for the next several years of growth — not for where the program is today.",
    },
    color: "#28C840",
    available: false,
  },
];

/* ─── Detail data ─── */

export const CASE_STUDY_DETAILS: Record<string, CaseStudyDetailData> = {
  "ai-revenue-automation-b2b": {
    slug: "ai-revenue-automation-b2b",
    stage: "00",
    client: "Confidential B2B Client",
    image: "/images/clients/client-2.png",
    imageBg: colors.accent,
    industry: "B2B Services",
    engagement: "Revenue Automation",
    result: { label: "Pipeline Visibility", value: "Restored" },
    piece: "T",
    context: "B2B Services Business · Sales-Driven Organization",
    title: "AI-Enabled Revenue Automation System for a Growing B2B Business",
    summary:
      "Designed and implemented an AI-assisted sales automation system to reduce manual lead handling, improve prioritization, and create clear visibility across the revenue pipeline.",
    story: {
      context:
        "A growing B2B services business with healthy inbound demand, but operations strained by manual lead handling and inconsistent qualification.",
      approach:
        "System-first diagnosis, then an AI-assisted automation layer designed around the real sales motion rather than CRM defaults.",
      outcome:
        "Reduced manual handling, faster response times, and clear pipeline visibility — without adding headcount.",
    },
    tags: ["Revenue Automation", "AI Intelligence", "CRM Workflows"],
    color: colors.accent,
    available: true,
    companyType: "Sales-Driven Business",
    engagementType: "Revenue Automation & AI-Assisted Systems",
    status: "Live in Production",
    oneLiner:
      "Designed and deployed an AI-assisted sales automation system that reduced manual effort, improved lead prioritization, and created reliable visibility across the revenue pipeline.",
    sections: [
      {
        num: "01",
        title: "Background & Context",
        blocks: [
          {
            type: "paragraph",
            text: "The business was experiencing consistent inbound demand through multiple channels, supported by a growing sales team. While lead volume was healthy, operational strain was increasing as the team scaled.",
          },
          {
            type: "paragraph",
            text: "Sales operations relied heavily on manual processes for lead qualification, follow-ups, and internal coordination. As volume increased, maintaining consistency and visibility became increasingly difficult.",
          },
          {
            type: "paragraph",
            text: "Leadership needed a way to scale revenue operations without adding proportional headcount or operational complexity.",
          },
        ],
      },
      {
        num: "02",
        title: "The Problem",
        blocks: [
          {
            type: "paragraph",
            text: "The core challenges were not about tools, but about system design:",
          },
          {
            type: "list",
            items: [
              "Leads entered from multiple sources with inconsistent context",
              "Manual qualification slowed response times",
              "Sales reps spent excessive time triaging and updating records",
              "No reliable way to prioritize high-intent opportunities",
              "Limited visibility into pipeline health and bottlenecks",
            ],
          },
          {
            type: "paragraph",
            text: "These issues compounded as volume grew, creating revenue leakage and operational friction.",
          },
        ],
      },
      {
        num: "03",
        title: "The Approach",
        blocks: [
          {
            type: "paragraph",
            text: "Instead of adding more tools or surface-level automation, the engagement began with a system-level diagnosis. Key principles guiding the approach:",
          },
          {
            type: "list",
            items: [
              "Design around real sales workflows, not CRM defaults",
              "Reduce cognitive load on sales teams",
              "Use AI to support judgment, not replace it",
              "Build for long-term adaptability",
            ],
          },
          {
            type: "paragraph",
            text: "The focus was on how information, decisions, and responsibility flowed across the revenue lifecycle.",
          },
        ],
      },
      {
        num: "04",
        title: "The System Design",
        blocks: [
          {
            type: "paragraph",
            text: "The solution was designed as an integrated revenue system consisting of:",
          },
          {
            type: "list",
            items: [
              "A centralized lead ingestion layer",
              "Rule-based and AI-assisted qualification logic",
              "Intelligent routing to sales representatives",
              "Automated follow-ups triggered by behavior and context",
              "A CRM workflow redesigned around actual sales motion",
              "Reporting views that reflected pipeline reality, not vanity metrics",
            ],
          },
          {
            type: "paragraph",
            text: "AI was introduced selectively, where it added measurable value.",
          },
        ],
      },
      {
        num: "05",
        title: "The System Built",
        blocks: [
          {
            type: "paragraph",
            text: "Key Components",
          },
          {
            type: "components",
            items: [
              {
                title: "Automated Lead Ingestion",
                desc: "Leads from all sources entered a unified system with structured context preserved.",
              },
              {
                title: "AI-Assisted Lead Scoring",
                desc: "Behavioral and contextual signals were used to support prioritization, helping reps focus on the right opportunities first.",
              },
              {
                title: "Intelligent Routing Logic",
                desc: "Leads were assigned based on predefined rules and AI-supported insights, reducing delays and misrouting.",
              },
              {
                title: "Workflow-Driven Follow-ups",
                desc: "Consistent follow-ups were automated while allowing human intervention where needed.",
              },
              {
                title: "Revenue Visibility Layer",
                desc: "Dashboards and views surfaced pipeline health, stalled deals, and conversion patterns.",
              },
            ],
          },
          {
            type: "paragraph",
            text: "The system was integrated into the existing tool stack, not built as a parallel layer.",
          },
        ],
      },
      {
        num: "06",
        title: "Outcomes & Impact",
        blocks: [
          {
            type: "paragraph",
            text: "After implementation, the business experienced:",
          },
          {
            type: "list",
            items: [
              "Reduced manual lead handling across the sales team",
              "Faster and more consistent response times",
              "Improved focus on high-intent opportunities",
              "Clear ownership at each stage of the pipeline",
              "Greater confidence in pipeline visibility and forecasting",
            ],
          },
          {
            type: "paragraph",
            text: "The system scaled smoothly as volume increased, without adding operational overhead.",
          },
        ],
      },
      {
        num: "07",
        title: "Key Learnings",
        blocks: [
          {
            type: "list",
            items: [
              "AI delivers the most value when layered onto well-designed workflows",
              "Clear system ownership matters more than tool sophistication",
              "Automation should reduce decision fatigue, not add complexity",
              "Revenue systems must evolve alongside sales motion",
            ],
          },
          {
            type: "paragraph",
            text: "These learnings informed subsequent iterations and refinements.",
          },
        ],
      },
      {
        num: "08",
        title: "Closing Reflection",
        blocks: [
          {
            type: "paragraph",
            text: "This engagement reinforced the importance of designing revenue systems around real operational behavior — not theoretical models or generic templates.",
          },
          {
            type: "paragraph",
            text: "The same system-first, research-informed approach underpins every automation platform and product we build at Innovgeist, including our institutional work on GRADEguru.",
          },
        ],
      },
    ],
  },
};

export function getCaseStudyBySlug(slug: string): CaseStudyDetailData | null {
  return CASE_STUDY_DETAILS[slug] ?? null;
}
