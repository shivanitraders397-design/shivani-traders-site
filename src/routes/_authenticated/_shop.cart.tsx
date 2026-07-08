import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QtyStepper } from "@/components/QtyStepper";
import { StorageImage } from "@/components/StorageImage";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/_shop/cart")({
  component: CartPage,
});

function CartPage() {
  const { items, setQuantity, removeItem, totalPackets, totalPairs, totalAmount } =
    useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
        <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground" />
        <h1 className="mt-4 font-display text-3xl">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse the catalog and add packets to get started.
        </p>
        <Button asChild className="mt-8">
          <Link to="/catalog">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-4xl">Cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex gap-4 rounded-lg border border-border p-4"
            >
              <Link
                to="/product/$id"
                params={{ id: item.productId }}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-md bg-muted"
              >
                <StorageImage
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">
                      {item.code}
                    </p>
                    <Link
                      to="/product/$id"
                      params={{ id: item.productId }}
                      className="font-display text-lg hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {item.color} · {item.packetSize} pairs / packet
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove"
                    onClick={() => removeItem(item.productId)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <QtyStepper
                    value={item.quantity}
                    onChange={(v) => setQuantity(item.productId, v)}
                    max={item.stock}
                    size="sm"
                  />
                  <p className="font-medium">
                    {formatPrice(item.quantity * item.price)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-lg border border-border p-6">
          <h2 className="font-display text-2xl">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Total packets</dt>
              <dd className="font-medium">{totalPackets}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Total pairs</dt>
              <dd className="font-medium">{totalPairs}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base">
              <dt>Total</dt>
              <dd className="font-semibold">{formatPrice(totalAmount)}</dd>
            </div>
          </dl>
          <Button className="mt-6 w-full" size="lg" onClick={() => navigate({ to: "/checkout" })}>
            Place Order
          </Button>
          <Button asChild variant="outline" className="mt-2 w-full">
            <Link to="/catalog">Continue Shopping</Link>
          </Button>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Order notes and shipping details are added at checkout.
          </p>
        </aside>
      </div>
    </div>
  );
}
