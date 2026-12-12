import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// @supabase/ssr@0.5.2's createServerClient imports GenericSchema from a deep
// path (@supabase/supabase-js/dist/module/lib/types) that no longer exists in
// supabase-js >=2.48, so its typed overload collapses to `any` and the returned
// client loses the Database schema (every .from()/.rpc() becomes `never`). The
// runtime client is correct — only the type is lost — so we annotate the cookie
// callbacks and cast the result back to a schema-typed SupabaseClient. Remove the
// cast once @supabase/ssr is upgraded to a version that imports from the public
// entry point. See lib/supabase/client.ts and middleware.ts for the same fix.
type CookiesToSet = Parameters<SetAllCookies>[0];

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * Reads/writes the auth cookies. The `setAll` try/catch is required because
 * Server Components may not mutate cookies (middleware refreshes the session).
 */
export async function createClient(): Promise<SupabaseClient<Database>> {
  const cookieStore = await cookies();

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component — safe to ignore; middleware refreshes.
          }
        },
      },
    },
  );

  return supabase as unknown as SupabaseClient<Database>;
}
