export const metadata = {
  title: "FAQ | Wholemart",
  description: "Answers to common questions about orders, shipping and returns.",
};

const faqs = [
  { q: "How long does delivery take?", a: "Most orders arrive within 3-5 business days." },
  { q: "Can I return a product?", a: "Yes, returns are accepted within 7 days of delivery." },
  { q: "Which payment methods do you accept?", a: "We accept cards, UPI and net banking." },
  { q: "Do you offer bulk discounts?", a: "Yes, discounts apply automatically on larger orders." },
];

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">Frequently Asked Questions</h1>
      <dl className="mt-8 space-y-6">
        {faqs.map((f) => (
          <div key={f.q}>
            <dt className="font-semibold">{f.q}</dt>
            <dd className="mt-1 text-gray-600">{f.a}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
