import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { Routes } from "@/types/routes";

export default async function LoginPage() {
	const user = await getCurrentUser();

	if (user) redirect(Routes.Dashboard);

	return <AuthForm mode="login" />;
}
