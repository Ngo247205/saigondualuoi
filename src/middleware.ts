import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/env";
import { DEFAULT_APP_HOME, isPausedSocialPath } from "@/lib/navigation";
import { needsChallenge } from "@/lib/session-security";

const PROTECTED_PREFIXES = [
  "/security",
  "/privacy",
  "/settings",
  "/admin",
  "/verify-2fa",
  "/learn/me",
  "/learn/certificates",
  "/learn/exams",
];

const AUTH_PAGES = ["/login", "/register", "/confirm-email"];

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const read = request.method === "GET" || request.method === "HEAD";

  // Safely close legacy social & shop routes without loading legacy data or redirecting POST to GET.
  if (isPausedSocialPath(pathname)) {
    if (!read) {
      return new NextResponse(null, {
        status: 410,
        headers: { "Cache-Control": "no-store" },
      });
    }
    const url = request.nextUrl.clone();
    url.pathname = DEFAULT_APP_HOME;
    url.search = "";
    const redirectResponse = NextResponse.redirect(url, 307);
    redirectResponse.headers.set("Cache-Control", "private, no-store");
    return redirectResponse;
  }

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
  if (
    user &&
    !(read && ["/verify-2fa", "/auth/callback"].includes(pathname)) &&
    (await needsChallenge(supabase, user))
  ) {
    if (!read) {
      return new NextResponse(null, { status: 403, headers: { "Cache-Control": "no-store" } });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/verify-2fa";
    url.search = "";
    url.searchParams.set(
      "next",
      AUTH_PAGES.includes(pathname) ? DEFAULT_APP_HOME : pathname + request.nextUrl.search,
    );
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
    url.pathname = DEFAULT_APP_HOME;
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
