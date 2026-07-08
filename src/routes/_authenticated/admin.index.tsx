import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { IndianRupee, Package, ShoppingCart, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
});

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <p className="mt-3 font-display text-3xl">{value}</p>
    </div>
  );
}

function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const [ordersRes, itemsRes, profilesRes] = await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("order_items").select("product_code, product_name, quantity, subtotal"),
        supabase.from("profiles").select("id, business_name, email, status"),
      ]);
      if (ordersRes.error) throw ordersRes.error;
      if (itemsRes.error) throw itemsRes.error;
      if (profilesRes.error) throw profilesRes.error;
      return {
        orders: ordersRes.data ?? [],
        items: itemsRes.data ?? [],
        profiles: profilesRes.data ?? [],
      };
    },
  });

  if (isLoading || !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  const { orders, items, profiles } = data;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const active = orders.filter((o) => o.status !== "cancelled");
  const todayOrders = orders.filter((o) => new Date(o.created_at) >= todayStart);
  const monthOrders = orders.filter((o) => new Date(o.created_at) >= monthStart);
  const revenue = active.reduce((s, o) => s + Number(o.total_amount), 0);
  const pendingDealers = profiles.filter((p) => p.status === "pending").length;

  const topProducts = Object.values(
    items.reduce<Record<string, { code: string; name: string; qty: number; amount: number }>>(
      (acc, i) => {
        const key = i.product_code;
        acc[key] = acc[key] ?? { code: i.product_code, name: i.product_name, qty: 0, amount: 0 };
        acc[key].qty += i.quantity;
        acc[key].amount += Number(i.subtotal);
        return acc;
      },
      {},
    ),
  )
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const profileMap = new Map(profiles.map((p) => [p.id, p]));
  const topCustomers = Object.values(
    active.reduce<Record<string, { dealerId: string; count: number; amount: number }>>(
      (acc, o) => {
        acc[o.dealer_id] = acc[o.dealer_id] ?? { dealerId: o.dealer_id, count: 0, amount: 0 };
        acc[o.dealer_id].count += 1;
        acc[o.dealer_id].amount += Number(o.total_amount);
        return acc;
      },
      {},
    ),
  )
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-3xl">Dashboard</h1>
      {pendingDealers > 0 && (
        <p className="mt-2 rounded-md bg-gold-muted px-3 py-2 text-sm text-accent-foreground">
          {pendingDealers} dealer {pendingDealers === 1 ? "account is" : "accounts are"} awaiting
          approval.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Today's Orders" value={String(todayOrders.length)} icon={ShoppingCart} />
        <StatCard label="Monthly Orders" value={String(monthOrders.length)} icon={Package} />
        <StatCard label="Revenue" value={formatPrice(revenue)} icon={IndianRupee} />
        <StatCard label="Dealers" value={String(profiles.length)} icon={Users} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-border bg-card">
          <h2 className="border-b border-border px-5 py-4 font-display text-xl">Top Products</h2>
          {topProducts.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No sales yet.</p>
          ) : (
            <ul>
              {topProducts.map((p) => (
                <li key={p.code} className="flex items-center justify-between border-b border-border px-5 py-3 text-sm last:border-b-0">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.code}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{p.qty} packets</p>
                    <p className="text-xs text-muted-foreground">{formatPrice(p.amount)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card">
          <h2 className="border-b border-border px-5 py-4 font-display text-xl">Top Customers</h2>
          {topCustomers.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul>
              {topCustomers.map((c) => {
                const profile = profileMap.get(c.dealerId);
                return (
                  <li key={c.dealerId} className="flex items-center justify-between border-b border-border px-5 py-3 text-sm last:border-b-0">
                    <div>
                      <p className="font-medium">
                        {profile?.business_name || profile?.email || "Dealer"}
                      </p>
                      <p className="text-xs text-muted-foreground">{c.count} orders</p>
                    </div>
                    <p className="font-medium">{formatPrice(c.amount)}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-lg border border-border bg-card">
        <h2 className="border-b border-border px-5 py-4 font-display text-xl">Recent Orders</h2>
        {orders.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <ul>
            {orders.slice(0, 6).map((o) => {
              const profile = profileMap.get(o.dealer_id);
              return (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3 text-sm last:border-b-0">
                  <div>
                    <p className="font-medium">{o.order_number}</p>
                    <p className="text-xs text-muted-foreground">
                      {profile?.business_name || profile?.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-medium">{formatPrice(Number(o.total_amount))}</p>
                    <OrderStatusBadge status={o.status} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
