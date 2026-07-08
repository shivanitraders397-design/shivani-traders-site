import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StorageImage } from "@/components/StorageImage";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { useAccount } from "@/lib/use-account";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/_shop/checkout")({
  component: CheckoutPage,
});

const checkoutSchema = z.object({
  shippingName: z.string().trim().nonempty({ message: "Business / receiver name is required" }).max(150),
  shippingPhone: z.string().trim().min(7, { message: "Enter a valid phone number" }).max(20),
  shippingAddress: z.string().trim().nonempty({ message: "Shipping address is required" }).max(500),
  shippingCity: z.string().trim().nonempty({ message: "City is required" }).max(100),
  notes: z.string().trim().max(1000).optional(),
});

function CheckoutPage() {
  const { items, totalPackets, totalAmount, clear } = useCart();
  const { data: account } = useAccount();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    shippingName: "",
    shippingPhone: "",
    shippingAddress: "",
    shippingCity: "",
    notes: "",
  });

  useEffect(() => {
    if (account?.profile) {
      setForm((f) => ({
        ...f,
        shippingName: f.shippingName || account.profile!.business_name,
        shippingPhone: f.shippingPhone || (account.profile!.phone ?? ""),
        shippingAddress: f.shippingAddress || account.profile!.address,
        shippingCity: f.shippingCity || account.profile!.city,
      }));
    }
  }, [account]);

  if (items.length === 0 && !submitting) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-3xl">Nothing to check out</h1>
        <Button asChild className="mt-6">
          <Link to="/catalog">Browse Catalog</Link>
        </Button>
      </div>
    );
  }

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;
    const parsed = checkoutSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    try {
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          dealer_id: account.userId,
          notes: parsed.data.notes ?? "",
          shipping_name: parsed.data.shippingName,
          shipping_phone: parsed.data.shippingPhone,
          shipping_address: parsed.data.shippingAddress,
          shipping_city: parsed.data.shippingCity,
          total_amount: totalAmount,
          total_items: totalPackets,
        })
        .select()
        .single();
      if (error) throw error;

      const { error: itemsError } = await supabase.from("order_items").insert(
        items.map((i) => ({
          order_id: order.id,
          product_id: i.productId,
          product_code: i.code,
          product_name: i.name,
          image_url: i.imageUrl,
          color: i.color,
          packet_size: i.packetSize,
          price: i.price,
          quantity: i.quantity,
          subtotal: i.quantity * i.price,
        })),
      );
      if (itemsError) throw itemsError;

      // Persist shipping details back to the dealer profile for next time
      await supabase
        .from("profiles")
        .update({
          address: parsed.data.shippingAddress,
          city: parsed.data.shippingCity,
          phone: parsed.data.shippingPhone,
        })
        .eq("id", account.userId);

      clear();
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(`Order ${order.order_number} placed successfully`);
      navigate({ to: "/orders" });
    } catch (err) {
      console.error(err);
      toast.error("Could not place the order. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-4xl">Checkout</h1>

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-2xl">Dealer Information</h2>
            <div className="mt-4 rounded-lg border border-border p-4 text-sm">
              <p className="font-medium">{account?.profile?.business_name}</p>
              <p className="text-muted-foreground">{account?.profile?.contact_name}</p>
              <p className="text-muted-foreground">{account?.email}</p>
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl">Shipping Address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ship-name">Receiver / Store Name</Label>
                <Input id="ship-name" value={form.shippingName} onChange={set("shippingName")} required maxLength={150} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ship-phone">Phone</Label>
                <Input id="ship-phone" type="tel" value={form.shippingPhone} onChange={set("shippingPhone")} required maxLength={20} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="ship-address">Address</Label>
                <Textarea id="ship-address" value={form.shippingAddress} onChange={set("shippingAddress")} required maxLength={500} rows={3} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ship-city">City</Label>
                <Input id="ship-city" value={form.shippingCity} onChange={set("shippingCity")} required maxLength={100} />
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl">Order Notes</h2>
            <Textarea
              className="mt-4"
              placeholder="Any special instructions for this order (optional)…"
              value={form.notes}
              onChange={set("notes")}
              maxLength={1000}
              rows={4}
            />
          </section>
        </div>

        <aside className="h-fit rounded-lg border border-border p-6">
          <h2 className="font-display text-2xl">Order Summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map((i) => (
              <li key={i.productId} className="flex items-center gap-3 text-sm">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded bg-muted">
                  <StorageImage src={i.imageUrl} alt={i.name} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="flex-1">
                  <p className="font-medium leading-tight">{i.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {i.quantity} × {formatPrice(i.price)}
                  </p>
                </div>
                <p className="font-medium">{formatPrice(i.quantity * i.price)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-border pt-4 text-base">
            <span>Total</span>
            <span className="font-semibold">{formatPrice(totalAmount)}</span>
          </div>
          <Button type="submit" size="lg" className="mt-6 w-full" disabled={submitting}>
            {submitting ? "Placing order…" : "Confirm Order"}
          </Button>
        </aside>
      </form>
    </div>
  );
}
