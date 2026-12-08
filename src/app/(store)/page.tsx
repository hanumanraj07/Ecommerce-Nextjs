import Image from "next/image";
import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";
import { formatMoney } from "@/lib/format";

export const revalidate = 60;

export default async function HomePage() {
	await connectToDatabase();
	const products = await Product.find({ isActive: true }).sort({ rating: -1 }).limit(8).lean();
	const categories = await Product.distinct("category", { isActive: true });

	return (
		<main>
			<section className="bg-slate-950 px-6 py-20 text-white">
				<div className="mx-auto max-w-6xl">
					<p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-400">Fresh deals every day</p>
					<h1 className="max-w-3xl text-5xl font-bold leading-tight">Everything you need, delivered to your door.</h1>
					<Link href="/products" className="mt-8 inline-block rounded-full bg-amber-400 px-6 py-3 font-semibold text-slate-950">
						Shop all products
					</Link>
				</div>
			</section>
			<section className="mx-auto max-w-6xl px-6 py-14">
				<h2 className="text-2xl font-bold text-slate-900">Shop by category</h2>
				<div className="mt-5 flex flex-wrap gap-3">
					{categories.map((category) => (
						<Link key={category} href={`/categories/${encodeURIComponent(category.toLowerCase())}`} className="rounded-full border px-5 py-2 font-medium capitalize hover:border-slate-950">
							{category}
						</Link>
					))}
				</div>
			</section>
			<section className="mx-auto max-w-6xl px-6 pb-16">
				<h2 className="text-2xl font-bold text-slate-900">Featured products</h2>
				<div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
					{products.map((product) => (
						<article key={product._id.toString()} className="overflow-hidden rounded-2xl border bg-white">
							<div className="relative h-52 bg-slate-100">
								<Image src={product.images?.[0] || "/image.png"} alt={product.name} fill unoptimized className="object-cover" />
							</div>
							<div className="p-4">
								<p className="text-xs uppercase text-slate-500">{product.category}</p>
								<h3 className="mt-1 line-clamp-2 font-semibold">{product.name}</h3>
								<div className="mt-4 flex items-center justify-between">
									<span className="font-bold">${formatMoney(product.price)}</span>
									<Link href={`/products/${product._id}`} className="text-sm font-semibold text-blue-700">View</Link>
								</div>
							</div>
						</article>
					))}
				</div>
			</section>
		</main>
	);
}
