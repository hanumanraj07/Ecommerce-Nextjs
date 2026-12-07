import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";
import AdminProductForm from "@/components/admin/AdminProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectToDatabase();
  const product = await Product.findById(id).lean();
  if (!product) notFound();
  return (
    <main className="p-8"><h1 className="text-3xl font-bold">Edit product</h1><AdminProductForm product={{ id: product._id.toString(), name: product.name, description: product.description, price: product.price, stock: product.stock, category: product.category, subCategory: product.subCategory, brand: product.brand, image: product.images?.[0] || "", isActive: product.isActive }} /></main>
  );
}
