import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StorageImage } from "@/components/StorageImage";
import { supabase } from "@/integrations/supabase/client";
import { fetchCategories, primaryImage, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: AdminProducts,
});

interface FormState {
  code: string;
  name: string;
  description: string;
  categoryId: string;
  color: string;
  packetSize: string;
  price: string;
  stock: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
}

const emptyForm: FormState = {
  code: "",
  name: "",
  description: "",
  categoryId: "",
  color: "",
  packetSize: "6",
  price: "",
  stock: "0",
  isNewArrival: false,
  isBestSeller: false,
  isFeatured: false,
  isActive: true,
};

function AdminProducts() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [files, setFiles] = useState<File[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const { data: products = [] } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, product_images(*), categories(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Product[];
    },
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    queryClient.invalidateQueries({ queryKey: ["products"] });
    queryClient.invalidateQueries({ queryKey: ["categories"] });
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFiles([]);
    setRemovedImageIds([]);
    setDialogOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      code: p.code,
      name: p.name,
      description: p.description,
      categoryId: p.category_id ?? "",
      color: p.color,
      packetSize: String(p.packet_size),
      price: String(p.price),
      stock: String(p.stock),
      isNewArrival: p.is_new_arrival,
      isBestSeller: p.is_best_seller,
      isFeatured: p.is_featured,
      isActive: p.is_active,
    });
    setFiles([]);
    setRemovedImageIds([]);
    setDialogOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim() || !form.price) {
      toast.error("Code, name, and price are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        category_id: form.categoryId || null,
        color: form.color.trim(),
        packet_size: parseInt(form.packetSize) || 1,
        price: parseFloat(form.price) || 0,
        stock: parseInt(form.stock) || 0,
        is_new_arrival: form.isNewArrival,
        is_best_seller: form.isBestSeller,
        is_featured: form.isFeatured,
        is_active: form.isActive,
      };

      let productId: string;
      if (editing) {
        const { error } = await supabase.from("products").update(payload).eq("id", editing.id);
        if (error) throw error;
        productId = editing.id;
      } else {
        const { data, error } = await supabase.from("products").insert(payload).select().single();
        if (error) throw error;
        productId = data.id;
      }

      // Remove deleted images
      if (removedImageIds.length > 0) {
        await supabase.from("product_images").delete().in("id", removedImageIds);
      }

      // Upload new images to storage
      if (files.length > 0) {
        const existing = editing ? editing.product_images.length - removedImageIds.length : 0;
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const ext = file.name.split(".").pop() || "jpg";
          const path = `products/${productId}/${crypto.randomUUID()}.${ext}`;
          const { error: upErr } = await supabase.storage
            .from("product-images")
            .upload(path, file, { contentType: file.type });
          if (upErr) throw upErr;
          const { error: imgErr } = await supabase
            .from("product_images")
            .insert({ product_id: productId, url: path, sort_order: existing + i });
          if (imgErr) throw imgErr;
        }
      }

      toast.success(editing ? "Product updated" : "Product created");
      setDialogOpen(false);
      invalidate();
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Could not save product";
      toast.error(msg.includes("duplicate") ? "Product code already exists" : msg);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (p: Product) => {
    if (!confirm(`Delete ${p.name} (${p.code})? This cannot be undone.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) {
      toast.error("Could not delete product");
      return;
    }
    toast.success("Product deleted");
    invalidate();
  };

  const addCategory = async () => {
    const name = newCategory.trim();
    if (!name) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const { error } = await supabase
      .from("categories")
      .insert({ name, slug, sort_order: categories.length + 1 });
    if (error) {
      toast.error("Could not create category (name may already exist)");
      return;
    }
    setNewCategory("");
    toast.success("Category created");
    invalidate();
  };

  const filtered = products.filter((p) =>
    [p.code, p.name, p.color, p.categories?.name ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Products</h1>
        <Button onClick={openCreate}>
          <Plus className="mr-1.5 h-4 w-4" /> Add Product
        </Button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="New category name"
            className="w-44"
            maxLength={80}
          />
          <Button variant="outline" onClick={() => void addCategory()}>
            Add Category
          </Button>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-border">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">No products found.</p>
        ) : (
          filtered.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-4 border-b border-border p-3 last:border-b-0"
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-muted">
                <StorageImage
                  src={primaryImage(p)}
                  alt={p.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {p.name}{" "}
                  {!p.is_active && (
                    <span className="text-xs text-muted-foreground">(inactive)</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {p.code} · {p.categories?.name ?? "Uncategorised"} · {p.color} · Stock:{" "}
                  {p.stock}
                </p>
              </div>
              <div className="hidden text-right sm:block">
                <p className="font-medium">{formatPrice(Number(p.price))}</p>
                <p className="text-xs text-muted-foreground">
                  {p.is_new_arrival && "New "} {p.is_best_seller && "· Bestseller"}
                </p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => openEdit(p)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete"
                  onClick={() => void deleteProduct(p)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {editing ? "Edit Product" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Product Code</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  required
                  maxLength={40}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Product Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  maxLength={150}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) => setForm({ ...form, categoryId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Color</Label>
                <Input
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  maxLength={60}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Packet Size (pairs)</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.packetSize}
                  onChange={(e) => setForm({ ...form, packetSize: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Price per Packet (₹)</Label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Available Stock (packets)</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                maxLength={2000}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  ["isNewArrival", "New Arrival"],
                  ["isBestSeller", "Bestseller"],
                  ["isFeatured", "Featured"],
                  ["isActive", "Active"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={form[key]}
                    onCheckedChange={(v) => setForm({ ...form, [key]: v })}
                  />
                  {label}
                </label>
              ))}
            </div>

            {/* Images */}
            <div className="space-y-2">
              <Label>Images</Label>
              <div className="flex flex-wrap gap-2">
                {editing?.product_images
                  .filter((img) => !removedImageIds.includes(img.id))
                  .map((img) => (
                    <div key={img.id} className="relative h-20 w-20 overflow-hidden rounded border border-border">
                      <StorageImage src={img.url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        className="absolute right-0.5 top-0.5 rounded-full bg-background/90 p-0.5 shadow"
                        onClick={() => setRemovedImageIds((ids) => [...ids, img.id])}
                        aria-label="Remove image"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                {files.map((f, i) => (
                  <div key={i} className="relative h-20 w-20 overflow-hidden rounded border border-border">
                    <img src={URL.createObjectURL(f)} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      className="absolute right-0.5 top-0.5 rounded-full bg-background/90 p-0.5 shadow"
                      onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))}
                      aria-label="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-dashed border-border text-muted-foreground hover:bg-muted">
                  <ImagePlus className="h-5 w-5" />
                  <span className="text-[10px]">Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const list = Array.from(e.target.files ?? []);
                      setFiles((fs) => [...fs, ...list]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : editing ? "Save Changes" : "Create Product"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
