import Link from "next/link";

export default function AccessDeniedPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className="text-3xl font-bold">Access denied</h1>
      <p className="mt-3 text-slate-600">You do not have permission to view this page.</p>
      <Link href="/" className="mt-6 inline-block rounded bg-slate-950 px-5 py-3 font-semibold text-white">Back to storefront</Link>
    </main>
  );
}
