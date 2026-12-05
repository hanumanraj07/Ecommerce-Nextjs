import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className="h-fit rounded-xl border p-4">
          <nav className="space-y-2">
            <Link href="/orders" className="block rounded px-3 py-2 hover:bg-slate-100">My Orders</Link>
            <Link href="/wishlist" className="block rounded px-3 py-2 hover:bg-slate-100">Wishlist</Link>
            <Link href="/account" className="block rounded px-3 py-2 hover:bg-slate-100">Profile</Link>
          </nav>
        </aside>
        <div>{children}</div>
      </div>
    </main>
  );
}
