import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const AUTH_PATHS = ["/login", "/signup", "/forgot-password"];
const ARTIST_APP_PATHS = [
  "/dashboard",
  "/book",
  "/bookings",
  "/invite",
  "/bundles",
  "/split-sheets",
  "/settings",
];

function startsWithAny(path: string, prefixes: string[]) {
  return prefixes.some((p) => path === p || path.startsWith(p + "/"));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { response, supabase, user } = await updateSession(request);

  const isAuthPage = startsWithAny(pathname, AUTH_PATHS);
  const isOnboarding = pathname === "/onboarding";
  const isStudio = startsWithAny(pathname, ["/studio"]);
  const isAdmin = startsWithAny(pathname, ["/admin"]);
  const isArtistApp = startsWithAny(pathname, ARTIST_APP_PATHS);
  const needsAuth = isOnboarding || isStudio || isAdmin || isArtistApp;

  // Not signed in → bounce protected routes to login.
  if (!user) {
    if (needsAuth) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
    return response;
  }

  // Signed in: fetch role + onboarding state once (cheap, indexed).
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, profile_completed")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role ?? "artist";
  const completed = profile?.profile_completed ?? false;
  const home =
    role === "admin" ? "/admin" : role === "engineer" ? "/studio" : "/dashboard";

  // Already signed in → keep users out of the auth pages.
  if (isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = home;
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Role gates.
  if (isAdmin && role !== "admin") {
    return NextResponse.redirect(new URL(home, request.url));
  }
  if (isStudio && role !== "engineer" && role !== "admin") {
    return NextResponse.redirect(new URL(home, request.url));
  }

  // Onboarding gate (artists must complete profile + T&C before using the app).
  if (role === "artist") {
    if (!completed && isArtistApp) {
      return NextResponse.redirect(new URL("/onboarding", request.url));
    }
    if (completed && isOnboarding) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return response;
}

export const config = {
  // Run on everything except static assets and image files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
