"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  description: z.string().trim().min(5, "Description is required"),
  price: z.coerce.number().min(0, "Price must be positive"),
  stock: z.coerce.number().int().min(0, "Stock must be zero or more"),
  category: z.string().trim().min(2, "Category is required"),
  subCategory: z.string().trim().optional().default(""),
  brand: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  isActive: z.boolean(),
});

type ProductValues = z.infer<typeof productSchema>;

export default function AdminProductForm({ product }: { product?: Omit<ProductValues, "isActive"> & { id: string; isActive: boolean } }) {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProductValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product ? { ...product, isActive: product.isActive } : { name: "", description: "", price: 0, stock: 0, category: "", subCategory: "", brand: "", image: "", isActive: true },
  });

  async function submit(values: ProductValues) {
    const body = { ...values, images: values.image ? [values.image] : [] };
    const response = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
      method: product ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) { alert(result.message || "Unable to save product"); return; }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="mt-6 max-w-2xl space-y-4 rounded-xl bg-white p-6">
      {([
        ["name", "Name", "text"],
        ["description", "Description", "textarea"],
        ["price", "Price", "number"],
        ["stock", "Stock", "number"],
        ["category", "Category", "text"],
        ["subCategory", "Subcategory", "text"],
        ["brand", "Brand", "text"],
        ["image", "Image URL", "text"],
      ] as const).map(([name, label, type]) => (
        <div key={name}>
          <label htmlFor={name} className="mb-1 block text-sm font-semibold">{label}</label>
          {type === "textarea" ? <textarea id={name} {...register(name)} className="w-full rounded border px-3 py-2" /> : <input id={name} type={type} step={name === "price" ? "0.01" : undefined} {...register(name)} className="w-full rounded border px-3 py-2" />}
          {errors[name] && <p role="alert" className="mt-1 text-sm text-red-700">{errors[name]?.message}</p>}
        </div>
      ))}
      <label className="flex items-center gap-2"><input type="checkbox" {...register("isActive")} /> Active product</label>
      <button type="submit" disabled={isSubmitting} className="rounded bg-slate-950 px-5 py-3 font-semibold text-white disabled:opacity-60">{isSubmitting ? "Saving..." : "Save product"}</button>
    </form>
  );
}
