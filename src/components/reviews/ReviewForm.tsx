"use client";

import { useState, type FormEvent } from "react";

export default function ReviewForm({ productId }: { productId: string }) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/products/${productId}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rating: Number(form.get("rating")),
        comment: String(form.get("comment") || ""),
      }),
    });
    const result = await response.json();
    if (!response.ok) {
      setMessage(result.message || "Unable to save review");
    } else {
      setMessage("Review saved");
      event.currentTarget.reset();
      window.location.reload();
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={submit} className="mt-8 max-w-xl rounded-xl border p-5">
      <h3 className="font-bold">Write a verified review</h3>
      <label htmlFor={`rating-${productId}`} className="mt-4 block text-sm font-semibold">Rating</label>
      <select id={`rating-${productId}`} name="rating" required className="mt-1 w-full rounded border px-3 py-2">
        <option value="5">5 - Excellent</option>
        <option value="4">4 - Good</option>
        <option value="3">3 - Average</option>
        <option value="2">2 - Poor</option>
        <option value="1">1 - Very poor</option>
      </select>
      <label htmlFor={`comment-${productId}`} className="mt-4 block text-sm font-semibold">Comment</label>
      <textarea id={`comment-${productId}`} name="comment" required minLength={3} maxLength={1000} className="mt-1 w-full rounded border px-3 py-2" />
      {message && <p role="alert" className="mt-3 text-sm">{message}</p>}
      <button type="submit" disabled={submitting} className="mt-4 rounded bg-slate-950 px-5 py-2 font-semibold text-white disabled:opacity-60">
        {submitting ? "Saving..." : "Submit review"}
      </button>
    </form>
  );
}
