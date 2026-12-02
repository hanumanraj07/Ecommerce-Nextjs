import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16 text-center">
      <h1 className="text-3xl font-bold">Not found</h1>
      <Link href="/" className="mt-5 inline-block rounded bg-slate-950 px-5 py-3 font-semibold text-white">Go home</Link>
    </main>
  );
}
