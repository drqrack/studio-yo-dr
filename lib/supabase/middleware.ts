import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// See lib/supabase/server.ts for why the schema generic and cookie callbacks
// need explicit typing against @supabase/ssr@0.5.2 + supabase-js >=2.48.
type CookiesToSet = Parameters<SetAllCookies>[0];

/**
 * Refreshes the Supabase auth session on every request and returns the response
 * (with refreshed cookies), the client, and the current user. Call `getUser()`
 * result is authoritative — never trust `getSession()` in middleware.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const typedSupabase = supabase as unknown as SupabaseClient<Database>;

  const {
    data: { user },
  } = await typedSupabase.auth.getUser();

  return { response, supabase: typedSupabase, user };
}
