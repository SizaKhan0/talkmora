import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return reply({ error: "Sign in required." }, 401);
  const callerClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } });
  const { data: authData, error: authError } = await callerClient.auth.getUser();
  const caller = authData.user;
  if (authError || !caller) return reply({ error: "Your session is invalid. Please sign in again." }, 401);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const isSuperAdmin = caller.app_metadata?.role === "super_admin";
  const { data: callerRole } = await admin.from("user_roles").select("role").eq("user_id", caller.id).maybeSingle();
  const isAdmin = isSuperAdmin || caller.app_metadata?.role === "admin" || callerRole?.role === "admin";
  if (!isAdmin) return reply({ error: "Admin access required." }, 403);
  try {
    const body = await req.json();
    if (body.action === "list") {
      const [{ data: roles, error: rolesError }, { data: profiles }] = await Promise.all([
        admin.from("user_roles").select("user_id, role, created_at").order("created_at", { ascending: false }),
        admin.from("profiles").select("id, display_name, username"),
      ]);
      if (rolesError) throw rolesError;
      const { data: users, error: usersError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (usersError) throw usersError;
      const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));
      const emailById = new Map(users.users.map((u) => [u.id, u.email ?? ""]));
      return reply({ members: (roles ?? []).map((r) => {
        const p = profileById.get(r.user_id);
        return { user_id: r.user_id, role: r.role, display_name: p?.display_name ?? "TalkMora member", username: p?.username ?? null, email: emailById.get(r.user_id) ?? "" };
      }) });
    }
    if (body.action === "create") {
      const email = String(body.email ?? "").trim().toLowerCase();
      const displayName = String(body.displayName ?? "").trim().slice(0, 80);
      const password = String(body.password ?? "");
      const role = String(body.role ?? "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: "Enter a valid email address." }, 400);
      if (!displayName) return reply({ error: "Enter a name." }, 400);
      if (password.length < 12) return reply({ error: "Use a password with at least 12 characters." }, 400);
      if (!["admin", "moderator", "editor"].includes(role)) return reply({ error: "Choose a valid staff role." }, 400);
      if (role === "admin" && !isSuperAdmin) return reply({ error: "Only the Super Admin can create Admin accounts." }, 403);
      const { data: created, error: createError } = await admin.auth.admin.createUser({ email, password, email_confirm: false, user_metadata: { display_name: displayName } });
      if (createError || !created.user) throw createError ?? new Error("Account creation failed.");
      const { error: profileError } = await admin.from("profiles").upsert({ id: created.user.id, display_name: displayName });
      const { error: roleError } = await admin.from("user_roles").upsert({ user_id: created.user.id, role, assigned_by: caller.id, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (profileError || roleError) {
        await admin.auth.admin.deleteUser(created.user.id);
        throw profileError ?? roleError;
      }
      return reply({ success: true, user_id: created.user.id, email, role, verificationRequired: true });
    }
    if (body.action === "update") {
      const targetId = String(body.userId ?? "");
      if (!targetId || targetId === caller.id) return reply({ error: "Choose another staff account to update." }, 400);
      const { data: targetRole } = await admin.from("user_roles").select("role").eq("user_id", targetId).maybeSingle();
      if (!targetRole) return reply({ error: "Staff account not found." }, 404);
      if (targetRole.role === "admin" && !isSuperAdmin) return reply({ error: "Only the Super Admin can update Admin accounts." }, 403);
      const updates: { email?: string; password?: string; email_confirm?: boolean } = {};
      if (body.email !== undefined) {
        const nextEmail = String(body.email).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) return reply({ error: "Enter a valid email address." }, 400);
        updates.email = nextEmail; updates.email_confirm = false;
      }
      if (body.password) {
        const nextPassword = String(body.password);
        if (nextPassword.length < 12) return reply({ error: "Use a password with at least 12 characters." }, 400);
        updates.password = nextPassword;
      }
      if (!Object.keys(updates).length) return reply({ error: "No changes provided." }, 400);
      const { error } = await admin.auth.admin.updateUserById(targetId, updates);
      if (error) throw error;
      return reply({ success: true, emailVerificationRequired: Boolean(updates.email) });
    }
    return reply({ error: "Unknown action." }, 400);
  } catch (error) {
    console.error("manage-staff:", error);
    return reply({ error: error instanceof Error ? error.message : "Staff management failed." }, 400);
  }
});