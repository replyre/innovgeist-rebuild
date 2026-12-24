export const WHATSAPP_NUMBER = "919305602733";
export const PAGE_URL = "https://innovgeist.com/christmas-gift";

export type GiftChoice = "audit" | "automation";

export const GIFTS: { id: GiftChoice; title: string; text: string; meta: string }[] = [
  {
    id: "audit",
    title: "Free automation audit",
    text: "We look at how enquiries, bookings, payments and follow-ups move through your business, then send you a short plan: where work leaks and what to automate first.",
    meta: "30-minute call + written plan",
  },
  {
    id: "automation",
    title: "One automation, built free",
    text: "We build one small workflow on tools you already use. For example: website form → Google Sheet → instant WhatsApp or email alert to you.",
    meta: "One workflow, set up in January",
  },
];

export const TERMS = [
  "Open to the first 10 businesses. Claims are reviewed in the order they arrive.",
  "Claim by 31 December 2026. Free builds start in January 2027.",
  "One gift per business. The free build is one small workflow.",
  "Tool and message costs, if any, stay with you (for example WhatsApp API messages or app plans).",
  "Changes and support after handover are paid work, only if you want them.",
];

export const AUTOMATIONS: { tag: string; title: string; text: string; tools: string[] }[] = [
  {
    tag: "Leads",
    title: "Instant lead alerts",
    text: "Every new enquiry from your website, Instagram or ads reaches your phone in seconds, by WhatsApp or email.",
    tools: ["Website form", "Meta lead ads", "WhatsApp"],
  },
  {
    tag: "Follow-up",
    title: "Automatic follow-ups",
    text: "Each enquiry gets a reply right away, and your team gets a nudge when nobody has called back.",
    tools: ["Email", "WhatsApp", "Google Sheets"],
  },
  {
    tag: "Bookings",
    title: "Appointment reminders",
    text: "A confirmation when someone books and a reminder the day before, so fewer people miss their slot.",
    tools: ["Google Calendar", "WhatsApp", "Email"],
  },
  {
    tag: "Payments",
    title: "Payment reminders",
    text: "Polite reminders before and after a due date, sent from your sheet or invoicing tool, stopping once paid.",
    tools: ["Google Sheets", "Razorpay", "Email"],
  },
  {
    tag: "Data",
    title: "All forms in one sheet",
    text: "Every form entry from every source in one Google Sheet, cleaned, tagged and free of duplicates.",
    tools: ["Google Forms", "Website", "Google Sheets"],
  },
  {
    tag: "Reports",
    title: "Morning business report",
    text: "Yesterday's leads, sales and pending tasks in your inbox or WhatsApp at 9 am, every day.",
    tools: ["Google Sheets", "Email", "WhatsApp"],
  },
  {
    tag: "Reviews",
    title: "Google review requests",
    text: "After a visit or delivery, happy customers get a short message with your Google review link.",
    tools: ["WhatsApp", "Email", "Google Business Profile"],
  },
  {
    tag: "Invoices",
    title: "Invoices that send themselves",
    text: "When an order is paid, the invoice is created, emailed to the customer and saved to Drive.",
    tools: ["Razorpay", "Google Docs", "Gmail"],
  },
];
