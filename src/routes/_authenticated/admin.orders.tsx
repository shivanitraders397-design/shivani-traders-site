import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Input } from "@/components/ui/input";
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
import { OrderStatusBadge, ORDER_STATUSES, type OrderStatus } from "@/components/OrderStatusBadge";
import { StorageImage } from "@/components/StorageImage";
import { supabase } from "@/integrations/supabase/client";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { Tables } from "@/integrations/supabase/types";

const searchSchema = z.object({
  q: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/admin/orders")({
  validateSearch: searchSchema,
  component: AdminOrders,
});

type OrderWithItems = Tables<"orders"> & { order_items: Tables<"order_items">[] };

function AdminOrders() {
  const { q = "" } = Route.useSearch();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState(q);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [selected, setSelected] = useState<OrderWithItems | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const [ordersRes, profilesRes] = await Promise.all([
        supabase
          .from("orders")
          .select("*, order_items(*)")
          .order("created_at", { ascending: false }),
        supabase.from("profiles").select("id, business_name, contact_name, email, phone"),
      ]);
      if (ordersRes.error) throw ordersRes.error;
      if (profilesRes.error) throw profilesRes.error;
      return {
        orders: (ordersRes.data ?? []) as OrderWithItems[],
        profiles: profilesRes.data ?? [],
      };
    },
  });

  const profileMap = new Map((data?.profiles ?? []).map((p) => [p.id, p]));

  const updateStatus = async (order: OrderWithItems, status: OrderStatus) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", order.id);
    if (error) {
      toast.error("Could not update status");
      return;
    }
    toast.success(`${order.order_number} marked ${status}`);
    queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    setSelected((s) => (s && s.id === order.id ? { ...s, status } : s));
  };

  const filtered = (data?.orders ?? []).filter((o) => {
    const profile = profileMap.get(o.dealer_id);
    const haystack = [
      o.order_number,
      profile?.business_name ?? "",
      profile?.email ?? "",
      o.shipping_city,
    ]
      .join(" ")
      .toLowerCase();
    return (
      haystack.includes(search.toLowerCase()) &&
      (statusFilter === "all" || o.status === statusFilter)
    );
  });

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-3xl">Orders</h1>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order no, dealer, city…"
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as OrderStatus | "all")}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-border">
        {isLoading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Loading orders…</p>
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">No orders found.</p>
        ) : (
          filtered.map((o) => {
            const profile = profileMap.get(o.dealer_id);
            return (
              <div
                key={o.id}
                className="flex flex-wrap items-center gap-3 border-b border-border p-4 last:border-b-0"
              >
                <button
                  className="min-w-0 flex-1 text-left"
                  onClick={() => setSelected(o)}
                >
                  <p className="font-medium hover:underline">{o.order_number}</p>
                  <p className="text-xs text-muted-foreground">
                    {profile?.business_name || profile?.email} · {formatDateTime(o.created_at)} ·{" "}
                    {o.total_items} packets
                  </p>
                </button>
                <p className="font-medium">{formatPrice(Number(o.total_amount))}</p>
                <Select
                  value={o.status}
                  onValueChange={(v) => void updateStatus(o, v as OrderStatus)}
                >
                  <SelectTrigger className="w-32 capitalize">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ORDER_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            );
          })
        )}
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3 font-display text-2xl">
                  {selected.order_number} <OrderStatusBadge status={selected.status} />
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    Dealer
                  </p>
                  <p className="mt-1 font-medium">
                    {profileMap.get(selected.dealer_id)?.business_name}
                  </p>
                  <p className="text-muted-foreground">
                    {profileMap.get(selected.dealer_id)?.contact_name}
                  </p>
                  <p className="text-muted-foreground">
                    {profileMap.get(selected.dealer_id)?.email} ·{" "}
                    {profileMap.get(selected.dealer_id)?.phone}
                  </p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    Shipping
                  </p>
                  <p className="mt-1 font-medium">{selected.shipping_name}</p>
                  <p className="text-muted-foreground">{selected.shipping_phone}</p>
                  <p className="text-muted-foreground">
                    {selected.shipping_address}, {selected.shipping_city}
                  </p>
                </div>
              </div>
              {selected.notes && (
                <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                  “{selected.notes}”
                </p>
              )}
              <div className="overflow-hidden rounded-lg border border-border">
                {selected.order_items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 border-b border-border p-3 text-sm last:border-b-0"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded bg-muted">
                      <StorageImage
                        src={item.image_url}
                        alt={item.product_name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.product_code} · {item.quantity} × {formatPrice(Number(item.price))}
                      </p>
                    </div>
                    <p className="font-medium">{formatPrice(Number(item.subtotal))}</p>
                  </div>
                ))}
                <div className="flex justify-between bg-secondary/50 p-3 text-sm">
                  <p className="font-medium">Total · {selected.total_items} packets</p>
                  <p className="font-semibold">{formatPrice(Number(selected.total_amount))}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
