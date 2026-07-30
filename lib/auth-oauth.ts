import { createClient } from "@/lib/supabase/client";

export async function signInWithGoogle(from?: string | null) {
  const redirectTo = new URL("/auth/callback", window.location.origin);
  if (from && from.startsWith("/") && from !== "/login" && from !== "/signup") {
    redirectTo.searchParams.set("next", from);
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectTo.toString(),
    },
  });

  if (error) {
    throw error;
  }
}
