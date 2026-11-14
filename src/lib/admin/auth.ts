import type { SupabaseClient, User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { getServerClient } from "@/lib/supabase/server";
import type { AdminUserRow } from "@/types/database";

export interface AdminSession {
  sb: SupabaseClient;
  user: User;
  admin: AdminUserRow;
}

/**
 * The signed-in user, verified with Supabase Auth, and their admin_users row.
 * Returns null for visitors, and for signed-in users who are not active admins.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const sb = await getServerClient();
  if (!sb) return null;
  const { data, error } = await sb.auth.getUser();
  if (error || !data.user) return null;
  const { data: admin } = await sb
    .from("admin_users")
    .select("id, user_id, email, full_name, role, is_active")
    .eq("user_id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();
  if (!admin) return null;
  return { sb, user: data.user, admin: admin as AdminUserRow };
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
