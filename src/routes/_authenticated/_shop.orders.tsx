import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge, ORDER_STATUSES, type OrderStatus } from "@/components/OrderStatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/use-account";
import { formatDateTime, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/_shop/orders")({
  component: OrdersPage,
});

function OrdersPage() {
  const { data: account } = useAccount();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders", account?.userId],
    enabled: !!account,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("dealer_id", account!.userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-4xl">Order History</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["all", ...ORDER_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s as OrderStatus | "all")}
            className={`rounded-full border px-4 py-1.5 text-sm capitalize transition-colors ${
              filter === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border hover:bg-muted"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="mt-8 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-16 text-center">
          <Package className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-4 text-sm text-muted-foreground">No orders yet.</p>
          <Button asChild className="mt-6">
            <Link to="/catalog">Browse Catalog</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {filtered.map((o) => (
            <Link
              key={o.id}
              to="/order/$id"
              params={{ id: o.id }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4 transition-shadow hover:shadow-[var(--shadow-card)]"
            >
              <div>
                <p className="font-medium">{o.order_number}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDateTime(o.created_at)} · {o.total_items} packets
                </p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-medium">{formatPrice(Number(o.total_amount))}</p>
                <OrderStatusBadge status={o.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
