export const metadata = {
  title: "About | Wholemart",
  description: "Learn about Wholemart and what we stand for.",
};

const values = [
  { title: "Quality first", text: "Every product is checked before it reaches your door." },
  { title: "Fair prices", text: "Wholesale pricing without the hidden markups." },
  { title: "Fast delivery", text: "Orders ship quickly and arrive on time." },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">About Wholemart</h1>
      <p className="mt-4 text-gray-600">
        Wholemart is an online store built to make buying in bulk simple, affordable and reliable.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {values.map((v) => (
          <li key={v.title} className="rounded-xl border border-gray-200 p-4">
            <h2 className="font-semibold">{v.title}</h2>
            <p className="mt-1 text-sm text-gray-600">{v.text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
