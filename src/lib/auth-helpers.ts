import { redirect } from "next/navigation";
import { getCurrentUser, type AuthUser } from "@/lib/auth";

export async function requireUser(callbackUrl?: string): Promise<AuthUser> {
	const user = await getCurrentUser();
	if (!user) {
		redirect(callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login");
	}
	return user;
}

export async function requireAdmin(): Promise<AuthUser> {
	const user = await getCurrentUser();
	if (!user) {
		redirect("/login");
	}
	if (user.role !== "ADMIN") {
		redirect("/access-denied");
	}
	return user;
}
