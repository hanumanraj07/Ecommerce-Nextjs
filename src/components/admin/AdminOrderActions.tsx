"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const nextStatuses: Record<string, Array<{ status: string; label: string }>> = {
  PENDING: [{ status: "CONFIRMED", label: "Confirm" }, { status: "REJECTED", label: "Reject" }, { status: "CANCELLED", label: "Cancel" }],
  CONFIRMED: [{ status: "SHIPPED", label: "Mark shipped" }, { status: "REJECTED", label: "Reject" }, { status: "CANCELLED", label: "Cancel" }],
  SHIPPED: [{ status: "DELIVERED", label: "Mark delivered" }],
  RETURN_REQUESTED: [{ status: "RETURNED", label: "Approve return" }, { status: "RETURN_REJECTED", label: "Reject return" }],
};

export default function AdminOrderActions({ orderId, status }: { orderId: string; status: string }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  async function update(nextStatus: string) {
    if (["REJECTED", "CANCELLED", "RETURNED", "RETURN_REJECTED"].includes(nextStatus) && !reason.trim()) {
      setError("A reason is required");
      return;
    }
    const response = await fetch(`/api/orders/${orderId}/status`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus, reason: reason || "Status updated by administrator" }) });
    const result = await response.json();
    if (!response.ok) { setError(result.message || "Unable to update order"); return; }
    router.refresh();
  }
  return (
    <div className="rounded-xl bg-white p-5">
      <label htmlFor="admin-reason" className="mb-1 block text-sm font-semibold">Reason / note</label>
      <input id="admin-reason" value={reason} onChange={(event) => setReason(event.target.value)} className="w-full max-w-md rounded border px-3 py-2" />
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">{(nextStatuses[status] || []).map((item) => <button key={item.status} onClick={() => update(item.status)} className="rounded bg-slate-950 px-4 py-2 text-sm font-semibold text-white">{item.label}</button>)}</div>
    </div>
  );
}
