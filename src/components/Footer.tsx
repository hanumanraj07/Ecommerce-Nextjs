export default function Footer() {
  return (
    <footer className="border-t bg-slate-950 px-6 py-8 text-slate-300">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <p className="font-semibold text-white">WholeMart</p>
        <div className="flex gap-5 text-sm">
          <a href="/about">About</a>
          <a href="/terms">Terms</a>
          <a href="/contact">Contact</a>
        </div>
      </div>
    </footer>
  );
}
