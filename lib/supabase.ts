import { createClient } from "@supabase/supabase-js";

// Server-only. Never import this file into a "use client" component —
// the service role key bypasses all database restrictions.
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);