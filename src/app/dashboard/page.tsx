import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Clock,
  LayoutDashboard,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import { getCurrentUser } from "@/lib/auth";
import { Routes } from "@/types/routes";
import Link from "next/link";

const stats = [
  {
    title: "Total Revenue",
    value: "$24,580",
    change: "+12.5%",
    positive: true,
    icon: TrendingUp,
    description: "Compared to last month",
  },
  {
    title: "Total Users",
    value: "1,248",
    change: "+8.2%",
    positive: true,
    icon: Users,
    description: "Compared to last month",
  },
  {
    title: "Total Orders",
    value: "856",
    change: "-3.4%",
    positive: false,
    icon: ShoppingBag,
    description: "Compared to last month",
  },
  {
    title: "Growth Rate",
    value: "18.6%",
    change: "+4.1%",
    positive: true,
    icon: TrendingUp,
    description: "Compared to last month",
  },
];

const activities = [
  {
    title: "New user registered",
    description: "John Doe created a new account",
    time: "5 minutes ago",
    color: "bg-blue-500",
  },
  {
    title: "New order received",
    description: "Order #ORD-1024 was placed",
    time: "25 minutes ago",
    color: "bg-green-500",
  },
  {
    title: "Payment completed",
    description: "Payment of $240.00 received",
    time: "1 hour ago",
    color: "bg-purple-500",
  },
  {
    title: "Product updated",
    description: "Wireless Headphones inventory updated",
    time: "3 hours ago",
    color: "bg-orange-500",
  },
];

const quickActions = [
  {
    title: "Add New User",
    description: "Create a new user account",
    icon: Users,
  },
  {
    title: "Create Order",
    description: "Add a new order",
    icon: ShoppingBag,
  },
  {
    title: "View Reports",
    description: "Check your business performance",
    icon: TrendingUp,
  },
];

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect(Routes.Login);
  }

  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-white p-6 lg:block">
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2 text-white">
            <LayoutDashboard size={22} />
          </div>
          <span className="text-xl font-bold">DashFlow</span>
        </div>

        <nav className="space-y-2" aria-label="Main navigation">
          <Link
            href={Routes.Dashboard}
            className="flex items-center gap-3 rounded-lg bg-indigo-50 px-4 py-3 font-medium text-indigo-600"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link
            href={Routes.Products}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-500 hover:bg-gray-50"
          >
            <Package size={20} />
            Products
          </Link>
          <a
            href="#users"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-500 hover:bg-gray-50"
          >
            <Users size={20} />
            Users
          </a>
          <a
            href="#orders"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-500 hover:bg-gray-50"
          >
            <ShoppingBag size={20} />
            Orders
          </a>
          <a
            href="#settings"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-500 hover:bg-gray-50"
          >
            <Settings size={20} />
            Settings
          </a>
        </nav>
      </aside>

      <main className="lg:ml-64">
        <header className="flex items-center justify-between border-b bg-white px-6 py-4 md:px-10">
          <div>
            <h1 className="text-xl font-semibold">Dashboard</h1>
            <p className="text-sm text-gray-500">
              Welcome back! Here&apos;s what&apos;s happening today.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              aria-label="Search"
              className="rounded-lg border p-2 text-gray-500 hover:bg-gray-50"
            >
              <Search size={20} />
            </button>
            <button
              aria-label="Notifications"
              className="relative rounded-lg border p-2 text-gray-500 hover:bg-gray-50"
            >
              <Bell size={20} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-600">
                {initials}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <LogoutButton />
            </div>
          </div>
        </header>

        <div className="p-6 md:p-10">
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white">
            <h2 className="text-2xl font-bold">Welcome, {user.name}!</h2>
            <p className="mt-2 text-indigo-100">
              Here&apos;s a quick overview of your business performance.
            </p>
            <button className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50">
              View Reports
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">{stat.title}</p>
                    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                      <Icon size={20} />
                    </div>
                  </div>

                  <h3 className="mt-4 text-2xl font-bold">{stat.value}</h3>

                  <div className="mt-3 flex items-center gap-2 text-sm">
                    {stat.positive ? (
                      <ArrowUpRight size={16} className="text-green-600" />
                    ) : (
                      <ArrowDownRight size={16} className="text-red-600" />
                    )}

                    <span
                      className={
                        stat.positive ? "text-green-600" : "text-red-600"
                      }
                    >
                      {stat.change}
                    </span>

                    <span className="text-gray-400">{stat.description}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-3">
            <section className="rounded-xl border bg-white p-6 xl:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Recent Activity</h2>
                <button className="text-sm font-medium text-indigo-600 hover:underline">
                  View all
                </button>
              </div>

              <div className="space-y-6">
                {activities.map((activity) => (
                  <div key={activity.title} className="flex gap-4">
                    <div className="relative">
                      <div
                        className={`mt-1.5 h-3 w-3 rounded-full ${activity.color}`}
                      />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="mt-1 text-sm text-gray-500">
                        {activity.description}
                      </p>
                      <p className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                        <Clock size={12} />
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border bg-white p-6">
              <h2 className="mb-6 text-lg font-semibold">Quick Actions</h2>

              <div className="space-y-3">
                {quickActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <button
                      key={action.title}
                      className="flex w-full items-center gap-3 rounded-lg border p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50"
                    >
                      <div className="rounded-lg bg-gray-100 p-2 text-gray-600">
                        <Icon size={20} />
                      </div>

                      <div className="flex-1">
                        <p className="text-sm font-medium">{action.title}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {action.description}
                        </p>
                      </div>

                      <Plus size={18} className="text-gray-400" />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <footer className="mt-10 text-center text-sm text-gray-400">
            © 2026 DashFlow. All rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
}
