export const COUNTRY_CODES = ["+971", "+91", "+44", "+1"] as const;

export const INDUSTRIES = [
  { value: "real-estate", label: "Real estate" },
  { value: "clinic", label: "Clinic" },
  { value: "salon-spa", label: "Salon or spa" },
  { value: "school", label: "School" },
  { value: "study-abroad", label: "Study abroad" },
  { value: "coaching", label: "Coaching" },
  { value: "other", label: "Other" },
] as const;

export const SOURCES = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "website-form", label: "Website form" },
  { value: "phone", label: "Phone calls" },
  { value: "portals", label: "Portals" },
  { value: "instagram", label: "Instagram" },
  { value: "google-ads", label: "Google ads" },
] as const;

export const CONSENT_VERSION = "2026-12-13";
export const CONSENT_TEXT = "I agree to Innovgeist contacting me about this audit on WhatsApp and email.";
