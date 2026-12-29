import type { INDUSTRIES } from "./options";

export type IndustryForm = {
  industry: (typeof INDUSTRIES)[number]["value"];
  noun: string;
  org: string;
  orgPlaceholder: string;
  size: { label: string; options: string[] };
  country: "+971" | "+91" | "+44" | "+1";
};

export const INDUSTRY_FORMS: Record<string, IndustryForm> = {
  schools: {
    industry: "school",
    noun: "school",
    org: "School or institute name",
    orgPlaceholder: "e.g. Green Valley Public School",
    size: { label: "Number of students", options: ["Under 300", "300 to 1,000", "1,000 to 3,000", "Over 3,000"] },
    country: "+91",
  },
  clinics: {
    industry: "clinic",
    noun: "clinic",
    org: "Clinic name",
    orgPlaceholder: "e.g. Smile Dental Care",
    size: { label: "Number of doctors", options: ["1 to 2", "3 to 5", "6 to 15", "More than 15"] },
    country: "+971",
  },
  "salons-spas": {
    industry: "salon-spa",
    noun: "salon or spa",
    org: "Salon or spa name",
    orgPlaceholder: "e.g. Glow Studio",
    size: { label: "Number of branches", options: ["1", "2 to 3", "4 to 10", "More than 10"] },
    country: "+971",
  },
  "real-estate": {
    industry: "real-estate",
    noun: "agency",
    org: "Agency or company name",
    orgPlaceholder: "e.g. Palm Realty",
    size: { label: "Number of agents", options: ["1 to 5", "6 to 20", "21 to 50", "More than 50"] },
    country: "+971",
  },
};
