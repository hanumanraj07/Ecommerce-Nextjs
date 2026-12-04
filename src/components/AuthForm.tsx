"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { loginSchema, signupSchema } from "@/schema/user";
import { Routes } from "@/types/routes";
import { useCartStore } from "@/lib/stores/cart.store";

type AuthMode = "login" | "register";

type AuthResponse = {
	message?: string;
};

export default function AuthForm({ mode }: { mode: AuthMode }) {
	const isRegister = mode === "register";
	const router = useRouter();
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const setCartItems = useCartStore((state) => state.setItems);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);

		const formData = new FormData(event.currentTarget);
		const payload = {
			...(isRegister ? { name: formData.get("name") } : {}),
			email: formData.get("email"),
			password: formData.get("password"),
			...(isRegister
				? {
						confirmPassword: formData.get("confirmPassword"),
						terms: formData.get("terms") === "on",
					}
				: {}),
		};
		const validation = isRegister
			? signupSchema.safeParse(payload)
			: loginSchema.safeParse(payload);

		if (!validation.success) {
			setError(validation.error.issues[0]?.message || "Please check your details.");
			setIsSubmitting(false);
			return;
		}

		try {
			const response = await fetch(`/api/auth/${mode}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			const result = (await response.json()) as AuthResponse;

			if (!response.ok) {
				throw new Error(result.message || "Authentication failed");
			}

			const guestItems = useCartStore.getState().items.map((item) => ({
				productId: item.productId,
				variant: item.variant,
				quantity: item.quantity,
			}));
			if (guestItems.length > 0) {
				const cartResponse = await fetch("/api/cart", {
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ items: guestItems }),
				});
				if (cartResponse.ok) {
					const cartResult = await cartResponse.json();
					const syncedItems = await Promise.all(
						(cartResult.data || []).map(async (row: { product: string; variant: string; quantity: number }) => {
							const productResponse = await fetch(`/api/products/${row.product}`);
							const productResult = await productResponse.json();
							const product = productResult.data;
							return product ? {
								productId: row.product,
								name: product.name,
								price: product.price,
								image: product.images?.[0] || "/image.png",
								variant: row.variant || "",
								quantity: row.quantity,
								stock: product.stock,
							} : null;
						}),
					);
					setCartItems(syncedItems.filter(Boolean) as never[]);
				}
			}

			const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
			router.replace(callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : Routes.Dashboard);
			router.refresh();
		} catch (submitError) {
			setError(
				submitError instanceof TypeError
					? "Could not connect to the server. Please try again."
					: submitError instanceof Error
						? submitError.message
						: "Unable to connect to the server.",
			);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<main className="mx-auto mt-12 w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
			<h1 className="mb-2 text-3xl font-bold text-gray-900">
				{isRegister ? "Create your account" : "Welcome back"}
			</h1>
			<p className="mb-6 text-sm text-gray-600">
				{isRegister
					? "Register to get started with WholeMart."
					: "Sign in to your WholeMart account."}
			</p>

			<form className="space-y-4" onSubmit={handleSubmit}>
				{isRegister && (
					<div>
						<label className="mb-1 block text-sm font-medium" htmlFor="name">
							Name
						</label>
						<input
							autoComplete="name"
							className="w-full rounded-md border border-gray-300 px-3 py-2"
							id="name"
							maxLength={80}
							minLength={1}
							name="name"
							required
						/>
					</div>
				)}
				<div>
					<label className="mb-1 block text-sm font-medium" htmlFor="email">
						Email
					</label>
					<input
						autoComplete="email"
						className="w-full rounded-md border border-gray-300 px-3 py-2"
						id="email"
						maxLength={254}
						name="email"
						required
						type="email"
					/>
				</div>
				<div>
					<label className="mb-1 block text-sm font-medium" htmlFor="password">
						Password
					</label>
					<input
						autoComplete={isRegister ? "new-password" : "current-password"}
						className="w-full rounded-md border border-gray-300 px-3 py-2"
						id="password"
						maxLength={128}
						minLength={isRegister ? 8 : 1}
						name="password"
						required
						type="password"
					/>
				</div>

				{isRegister && (
					<>
						<div>
							<label
								className="mb-1 block text-sm font-medium"
								htmlFor="confirmPassword"
							>
								Confirm password
							</label>
							<input
								autoComplete="new-password"
								className="w-full rounded-md border border-gray-300 px-3 py-2"
								id="confirmPassword"
								maxLength={128}
								minLength={8}
								name="confirmPassword"
								required
								type="password"
							/>
						</div>
						<label className="flex items-start gap-2 text-sm text-gray-600">
							<input
								className="mt-0.5"
								name="terms"
								required
								type="checkbox"
							/>
							<span>I accept the terms and conditions.</span>
						</label>
					</>
				)}

				{error && (
					<p className="text-sm text-red-700" role="alert">
						{error}
					</p>
				)}
				<button
					className="w-full rounded-md bg-cyan-600 px-4 py-2 font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
					disabled={isSubmitting}
					type="submit"
				>
					{isSubmitting
						? "Please wait..."
						: isRegister
							? "Create account"
							: "Sign in"}
				</button>
			</form>

			<p className="mt-6 text-sm text-gray-600">
				{isRegister ? "Already have an account? " : "New to WholeMart? "}
				<Link
					className="font-medium text-cyan-700 hover:underline"
					href={isRegister ? Routes.Login : Routes.Register}
				>
					{isRegister ? "Sign in" : "Create an account"}
				</Link>
			</p>
			<Link
				className="mt-4 inline-block text-sm text-gray-600 hover:text-cyan-700"
				href={Routes.Home}
			>
				Back to home
			</Link>
		</main>
	);
}
