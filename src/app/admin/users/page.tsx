import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/user";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await connectToDatabase();
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return (
    <main className="p-8"><h1 className="text-3xl font-bold">Users</h1><div className="mt-6 overflow-x-auto rounded-xl bg-white"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-4">Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>{users.map((user) => <tr key={user._id.toString()} className="border-b"><td className="p-4">{user.name}</td><td>{user.email}</td><td>{user.role}</td><td>{new Date(user.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div></main>
  );
}
