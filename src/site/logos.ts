const FILES: Record<string, string> = {
  whatsapp: "whatsapp.svg",
  "whatsapp business api": "whatsapp.svg",
  "google sheets": "google-sheets.svg",
  n8n: "n8n.svg",
  meta: "meta.svg",
  "meta lead ads": "meta.svg",
  "facebook & instagram lead ads": "meta.svg",
  facebook: "facebook.svg",
  "facebook lead ads": "facebook.svg",
  instagram: "instagram.svg",
  "google ads": "google-ads.svg",
  "google ads lead forms": "google-ads.svg",
  gmail: "gmail.svg",
  "enquiry emails": "gmail.svg",
  zoho: "zoho.svg",
  "zoho crm": "zoho.svg",
  "property finder": "property-finder.png",
  bayut: "bayut.jpg",
  dubizzle: "dubizzle.jpg",
  zapier: "zapier.svg",
  make: "make.svg",
  zoopla: "zoopla.png",
  "99acres": "99acres.png",
  magicbricks: "magicbricks.png",
};

export function logoFor(name: string): string | undefined {
  const f = FILES[name.trim().toLowerCase()];
  return f ? `/logos/${f}` : undefined;
}

export const isAppIcon = (src: string) => !src.endsWith(".svg");
