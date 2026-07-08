import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { StorageImage } from "@/components/StorageImage";
import { supabase } from "@/integrations/supabase/client";
import { formatDateTime, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/_shop/order/$id")({
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { id } = Route.useParams();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="h-64 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-3xl">Order not found</h1>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/orders"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Order History
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">{order.order_number}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed {formatDateTime(order.created_at)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-border p-4 text-sm">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Shipping
          </p>
          <p className="mt-2 font-medium">{order.shipping_name}</p>
          <p className="text-muted-foreground">{order.shipping_phone}</p>
          <p className="text-muted-foreground">
            {order.shipping_address}, {order.shipping_city}
          </p>
        </div>
        <div className="rounded-lg border border-border p-4 text-sm">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Notes
          </p>
          <p className="mt-2 text-muted-foreground">
            {order.notes || "No notes for this order."}
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-border">
        {order.order_items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 border-b border-border p-4 last:border-b-0"
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-muted">
              <StorageImage
                src={item.image_url}
                alt={item.product_name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                {item.product_code}
              </p>
              <p className="font-medium">{item.product_name}</p>
              <p className="text-xs text-muted-foreground">
                {item.color} · {item.packet_size} pairs/packet · {item.quantity} ×{" "}
                {formatPrice(Number(item.price))}
              </p>
            </div>
            <p className="font-medium">{formatPrice(Number(item.subtotal))}</p>
          </div>
        ))}
        <div className="flex justify-between bg-secondary/50 p-4">
          <p className="font-medium">Total · {order.total_items} packets</p>
          <p className="font-semibold">{formatPrice(Number(order.total_amount))}</p>
        </div>
      </div>
    </div>
  );
}
