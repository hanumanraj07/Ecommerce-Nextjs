import { getCurrentUser } from "@/lib/auth";

export default async function AccountPage() {
  const user = await getCurrentUser();
  return (
    <section>
      <h1 className="text-3xl font-bold">Profile</h1>
      <dl className="mt-6 rounded-xl border p-5">
        <div className="py-2"><dt className="text-sm text-slate-500">Name</dt><dd className="font-semibold">{user?.name}</dd></div>
        <div className="py-2"><dt className="text-sm text-slate-500">Email</dt><dd className="font-semibold">{user?.email}</dd></div>
        <div className="py-2"><dt className="text-sm text-slate-500">Role</dt><dd className="font-semibold">{user?.role}</dd></div>
      </dl>
    </section>
  );
}
