import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const { admin } = await requireAdmin();
  return (
    <div className="flex min-h-svh flex-col bg-ivory lg:flex-row">
      <aside className="bg-forest-900 p-4 text-ivory lg:w-60 lg:shrink-0 lg:p-5">
        <div className="flex items-center justify-between lg:block">
          <Link href="/admin/dashboard" className="font-display text-2xl font-semibold tracking-[0.18em]">TRIKOR</Link>
          <p className="text-xs text-ivory/60 lg:mt-1">Admin</p>
        </div>
        <div className="mt-4 lg:mt-8">
          <AdminNav />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-ivory/15 pt-4 text-xs text-ivory/70 lg:mt-10 lg:block lg:space-y-3">
          <p className="truncate">{admin.email}</p>
          <div className="flex gap-4">
            <Link href="/" className="underline underline-offset-4 hover:text-ivory">View website</Link>
            <form action={signOut}>
              <button type="submit" className="underline underline-offset-4 hover:text-ivory">Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
