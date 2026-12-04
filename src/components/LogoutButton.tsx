"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Routes } from "@/types/routes";
import { useCartStore } from "@/lib/stores/cart.store";

export default function LogoutButton() {
	const router = useRouter();
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	async function handleLogout() {
		setError("");
		setIsSubmitting(true);

		try {
			const response = await fetch("/api/auth/logout", { method: "POST" });

			if (!response.ok) {
				throw new Error("Unable to log out. Please try again.");
			}
			useCartStore.getState().clearCart();

			router.replace(Routes.Login);
			router.refresh();
		} catch (logoutError) {
			setError(
				logoutError instanceof Error
					? logoutError.message
					: "Unable to log out. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<div className="flex flex-col items-end gap-1">
			<button
				className="rounded-lg border px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-60"
				disabled={isSubmitting}
				onClick={handleLogout}
				type="button"
			>
				{isSubmitting ? "Signing out..." : "Sign out"}
			</button>
			{error && (
				<p className="text-xs text-red-700" role="alert">
					{error}
				</p>
			)}
		</div>
	);
}
