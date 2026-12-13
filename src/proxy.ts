import { NextResponse, type NextRequest } from "next/server";

const MARKET: Record<string, string> = { AE: "ae", IN: "in", GB: "uk", CA: "ca" };
const PREFIXED = ["ar", "hi"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  if (first === "en") {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  let res: NextResponse;
  if (PREFIXED.includes(first)) res = NextResponse.next();
  else {
    const url = request.nextUrl.clone();
    url.pathname = `/en${pathname === "/" ? "" : pathname}`;
    url.search = search;
    res = NextResponse.rewrite(url);
  }

  if (!request.cookies.has("ig_cur")) {
    const country = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "";
    res.cookies.set("ig_cur", MARKET[country] ?? "us", { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!api|admin|_next|opengraph-image|icon|apple-icon|favicon|sitemaps|.*\\..*).*)"],
};
