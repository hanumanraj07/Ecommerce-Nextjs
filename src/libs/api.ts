import type { ProductType } from "@/types/products";
import type { FakeStoreProduct } from "@/types/fakeStoreProduct";

// Change this in .env.local if the backend runs elsewhere.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3006";

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

async function request<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    const body = (await res.json()) as ApiResponse<T>;

    if (!res.ok || !body.success || body.data === undefined) {
      return null;
    }

    return body.data;
  } catch {
    // Backend is not reachable.
    return null;
  }
}

export function getProducts(): Promise<ProductType[] | null> {
  return request<ProductType[]>("/products");
}

export function getProduct(id: string | number): Promise<ProductType | null> {
  return request<ProductType>(`/product/${id}`);
}

function isFakeStoreProduct(value: unknown): value is FakeStoreProduct {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;
  const rating = product.rating;

  return (
    typeof product.id === "number" &&
    typeof product.title === "string" &&
    typeof product.price === "number" &&
    typeof product.description === "string" &&
    typeof product.category === "string" &&
    typeof product.image === "string" &&
    typeof rating === "object" &&
    rating !== null &&
    typeof (rating as Record<string, unknown>).rate === "number" &&
    typeof (rating as Record<string, unknown>).count === "number"
  );
}

export async function getFakeStoreProducts(): Promise<FakeStoreProduct[]> {
  const response = await fetch("https://fakestoreapi.com/products", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Fake Store API request failed (${response.status}).`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data) || !data.every(isFakeStoreProduct)) {
    throw new Error("Fake Store API returned an invalid products response.");
  }

  return data;
}
