"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <h1 className="text-2xl font-bold">Could not load admin data</h1>
      <button onClick={reset} className="mt-5 rounded bg-slate-950 px-5 py-3 font-semibold text-white">Retry</button>
    </main>
  );
}
