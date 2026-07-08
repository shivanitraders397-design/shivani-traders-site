import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Product = Tables<"products"> & {
  product_images: Tables<"product_images">[];
  categories: Tables<"categories"> | null;
};

export type Category = Tables<"categories">;

export const PRODUCT_SELECT = "*, product_images(*), categories(*)";

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function fetchProduct(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as Product) ?? null;
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export function primaryImage(product: Product): string {
  const imgs = [...(product.product_images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  return imgs[0]?.url ?? "";
}

export function matchesQuery(product: Product, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return [
    product.code,
    product.name,
    product.color,
    product.categories?.name ?? "",
  ]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}
