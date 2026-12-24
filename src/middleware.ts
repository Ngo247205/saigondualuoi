import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/env";
import { needsChallenge } from "@/lib/session-security";

const PROTECTED_PREFIXES = [
  "/security",
  "/privacy",
  "/messages",
  "/notifications",
  "/friends",
  "/settings",
  "/saved",
  "/admin",
  "/verify-2fa",
];

const AUTH_PAGES = ["/login", "/register", "/confirm-email"];

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function middleware(request: NextRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const read = request.method === "GET" || request.method === "HEAD";
  if (user || pathname.startsWith("/auth/")) {
    response.headers.set("Cache-Control", "private, no-store");
  }

  const redirectWithCookies = (url: URL) => {
    const redirectResponse = NextResponse.redirect(url);
    redirectResponse.headers.set("Cache-Control", "private, no-store");
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  };

  // The challenge uses Supabase Auth directly. A pending session may only
  // render the challenge or finish an Auth callback, never submit an action.
  if (user && !(read && ["/verify-2fa", "/auth/callback"].includes(pathname)) &&
      await needsChallenge(supabase, user)) {
    if (!read) return new NextResponse(null, { status: 403, headers: { "Cache-Control": "no-store" } });
    const url = request.nextUrl.clone();
    url.pathname = "/verify-2fa";
    url.search = "";
    url.searchParams.set("next", AUTH_PAGES.includes(pathname) ? "/feed" : pathname + request.nextUrl.search);
    return redirectWithCookies(url);
  }

  if (!user && isProtected(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", pathname + request.nextUrl.search);
    return redirectWithCookies(url);
  }

  if (user && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/feed";
    url.search = "";
    return redirectWithCookies(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|vendor/demucs/|vocal-worker.mjs|vocal-mdx.mjs|favicon.ico|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|webm)$).*)",
  ],
};
