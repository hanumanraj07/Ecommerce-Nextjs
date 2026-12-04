export const metadata = {
  title: "Contact | Wholemart",
  description: "Get in touch with the Wholemart team.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">Contact Us</h1>
      <p className="mt-4 text-gray-600">We usually reply within one business day.</p>
      <ul className="mt-8 space-y-2">
        <li>
          <span className="font-semibold">Email:</span> support@wholemart.example
        </li>
        <li>
          <span className="font-semibold">Phone:</span> +91 00000 00000
        </li>
        <li>
          <span className="font-semibold">Hours:</span> Mon-Sat, 9am-6pm IST
        </li>
      </ul>
    </main>
  );
}
