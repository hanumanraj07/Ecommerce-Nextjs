"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function OrderActions({ orderId, status, deliveredAt }: { orderId: string; status: string; deliveredAt?: string }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const canCancel = status === "PENDING" || status === "CONFIRMED";
  const withinWindow = deliveredAt ? Date.now() - new Date(deliveredAt).getTime() <= 7 * 24 * 60 * 60 * 1000 : false;
  const canReturn = status === "DELIVERED" && withinWindow;
  if (!canCancel && !canReturn) return null;

  async function submit(action: "cancel" | "return") {
    if (!reason.trim()) { setError("A reason is required"); return; }
    const response = await fetch(`/api/orders/${orderId}/status`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, reason }) });
    const result = await response.json();
    if (!response.ok) { setError(result.message || "Unable to update order"); return; }
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <label htmlFor="reason" className="mb-1 block text-sm font-semibold">Reason</label>
      <input id="reason" value={reason} onChange={(event) => setReason(event.target.value)} className="w-full rounded border px-3 py-2" />
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <div className="mt-3 flex justify-end gap-2">
        {canCancel && <button onClick={() => submit("cancel")} className="rounded border border-red-300 px-4 py-2 text-sm font-semibold text-red-700">Cancel order</button>}
        {canReturn && <button onClick={() => submit("return")} className="rounded border px-4 py-2 text-sm font-semibold">Request return</button>}
      </div>
    </div>
  );
}
