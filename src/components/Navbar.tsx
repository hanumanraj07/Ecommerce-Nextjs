import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import CartBadge from "@/components/cart/CartBadge";
import LogoutButton from "@/components/LogoutButton";

export default async function Navbar() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4" aria-label="Main navigation">
        <Link href="/" className="text-xl font-black text-slate-950">Whole<span className="text-amber-500">Mart</span></Link>
        <div className="flex items-center gap-5 text-sm font-semibold">
          <Link href="/products">Products</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/cart" className="relative">Cart <CartBadge /></Link>
          {user ? (
            <>
              <Link href="/orders">My Orders</Link>
              {user.role === "ADMIN" && <Link href="/admin">Admin</Link>}
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register" className="rounded-full bg-slate-950 px-4 py-2 text-white">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
