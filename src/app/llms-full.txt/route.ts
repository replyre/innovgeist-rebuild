import { llmsFullTxt } from "@/seo/llms";
import { textResponse } from "@/seo/xml";

export const dynamic = "force-static";

export function GET() {
  return textResponse(llmsFullTxt());
}
