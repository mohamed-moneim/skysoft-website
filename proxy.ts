import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

const LOCALES = ["en", "ar"];
const LOCALE_COOKIE = "NEXT_LOCALE";

function detectLocale(req: NextRequest) {
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  if (saved && LOCALES.includes(saved)) return saved;
  const accept = req.headers.get("accept-language") || "";
  return /^\s*ar\b/i.test(accept) ? "ar" : "en";
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ---- Admin protection ----
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();
    const session = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }
  if (pathname.startsWith("/api")) return NextResponse.next();

  // ---- Locale routing for the public site ----
  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) {
    const res = NextResponse.next();
    if (req.cookies.get(LOCALE_COOKIE)?.value !== first) {
      res.cookies.set(LOCALE_COOKIE, first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return res;
  }
  const url = req.nextUrl.clone();
  url.pathname = `/${detectLocale(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals and any file with an extension (images, robots.txt, sitemap.xml…)
  matcher: ["/((?!_next|.*\\..*).*)"],
};
