import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/admin/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin/dashboard");
  return (
    <main className="flex min-h-svh items-center justify-center bg-forest-900 px-5 py-16">
      <div className="w-full max-w-sm bg-ivory p-8">
        <p className="font-display text-2xl font-semibold tracking-[0.18em] text-forest-900">TRIKOR</p>
        <h1 className="mt-6 text-3xl text-forest-900">Admin sign in</h1>
        <div className="mt-6">
          {isSupabaseConfigured() ? (
            <LoginForm />
          ) : (
            <p className="border-l-2 border-olive-500 pl-3 text-sm text-charcoal-600">
              Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to
              .env.local, apply the migrations, then restart the server.
            </p>
          )}
        </div>
        <Link href="/" className="mt-8 inline-block text-sm text-forest-800 underline underline-offset-4">
          ← Back to the website
        </Link>
      </div>
    </main>
  );
}
