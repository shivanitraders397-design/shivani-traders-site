import { cn } from "@/lib/utils";
import type { Enums } from "@/integrations/supabase/types";

export type OrderStatus = Enums<"order_status">;

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "accepted",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

const styles: Record<OrderStatus, string> = {
  pending: "bg-gold-muted text-accent-foreground",
  accepted: "bg-secondary text-secondary-foreground",
  packed: "bg-accent text-accent-foreground",
  shipped: "bg-primary/10 text-primary",
  delivered: "bg-gold text-gold-foreground",
  cancelled: "bg-destructive/10 text-destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider",
        styles[status],
      )}
    >
      {status}
    </span>
  );
}
