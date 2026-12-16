import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

function reply(status: number, data: Record<string, unknown>) {
  return Response.json(data, { status, headers: cors });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return reply(405, { error: "Method not allowed" });

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const adminKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  // Deployment-specific safety gate: never call a different project's auth admin.
  // Set BECOMING_EXPECTED_SUPABASE_URL explicitly for each deployment.
  // SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are supplied by the platform.
  const expectedUrl = Deno.env.get("BECOMING_EXPECTED_SUPABASE_URL") ??
    "https://aqoaugennciniiwyduxd.supabase.co"; // safe Phoenix Test-only fallback; production must opt in explicitly
  const validProjectUrl = (value: string | undefined) =>
    /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(value || "");
  if (!validProjectUrl(url) || !validProjectUrl(expectedUrl) ||
      url !== expectedUrl || !anonKey || !adminKey) {
    return reply(503, { error: "Deletion is unavailable" });
  }

  const token = request.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return reply(401, { error: "Authentication required" });

  try {
    const credentials = await request.json().catch(() => null);
    const password = credentials?.password;
    if (typeof password !== "string" || password.length === 0 || password.length > 4096) {
      return reply(400, { error: "Password required" });
    }

    const options = { auth: { autoRefreshToken: false, persistSession: false } };
    const auth = createClient(url, anonKey, options);
    const { data: identity, error: identityError } = await auth.auth.getUser(token);
    const user = identity?.user;
    if (identityError || !user?.email || !user.email_confirmed_at) {
      return reply(401, { error: "Authentication required" });
    }
    const { data: confirmation, error: confirmationError } = await auth.auth.signInWithPassword({
      email: user.email,
      password,
    });
    if (confirmationError || confirmation?.user?.id !== user.id) {
      return reply(401, { error: "Authentication required" });
    }

    const admin = createClient(url, adminKey, options);
    const { error } = await admin.auth.admin.deleteUser(user.id, false);
    if (error) return reply(409, { error: "Deletion could not be completed" });
    return reply(200, { deleted: true });
  } catch {
    return reply(503, { error: "Deletion could not be completed" });
  }
});
