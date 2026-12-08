"use client";

export default function AccountError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-6 py-12 text-center">
      <h1 className="text-2xl font-bold">Could not load account data</h1>
      <button onClick={reset} className="mt-5 rounded bg-slate-950 px-5 py-3 font-semibold text-white">Retry</button>
    </main>
  );
}
