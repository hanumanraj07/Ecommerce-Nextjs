import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <main className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-slate-950 p-6 text-white lg:block">
        <Link href="/admin" className="text-xl font-black">WholeMart Admin</Link>
        <nav className="mt-8 space-y-2">
          <Link href="/admin" className="block rounded px-3 py-2 hover:bg-slate-800">Dashboard</Link>
          <Link href="/admin/products" className="block rounded px-3 py-2 hover:bg-slate-800">Products</Link>
          <Link href="/admin/orders" className="block rounded px-3 py-2 hover:bg-slate-800">Orders</Link>
          <Link href="/admin/users" className="block rounded px-3 py-2 hover:bg-slate-800">Users</Link>
          <Link href="/" className="mt-8 block rounded px-3 py-2 text-amber-400">View storefront</Link>
        </nav>
      </aside>
      <div className="lg:ml-64">{children}</div>
    </main>
  );
}
