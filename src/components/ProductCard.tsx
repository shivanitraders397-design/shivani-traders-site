import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogIn, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StorageImage } from "@/components/StorageImage";
import { QtyStepper } from "@/components/QtyStepper";
import { useCart } from "@/lib/cart";
import { useAccount } from "@/lib/use-account";
import { formatPrice } from "@/lib/format";
import { primaryImage, type Product } from "@/lib/catalog";

export function ProductCard({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const { data: account } = useAccount();
  const navigate = useNavigate();
  const image = primaryImage(product);
  const outOfStock = product.stock <= 0;
  const canOrder = !!account && (account.isAdmin || account.profile?.status === "approved");

  const handleAdd = () => {
    if (!account) {
      toast.info("Please sign in to place an order");
      navigate({ to: "/auth" });
      return;
    }
    if (!canOrder) {
      toast.error("Your dealer account is not approved yet");
      return;
    }
    addItem(
      {
        productId: product.id,
        code: product.code,
        name: product.name,
        imageUrl: image,
        color: product.color,
        packetSize: product.packet_size,
        price: Number(product.price),
        stock: product.stock,
      },
      qty,
    );
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-[var(--shadow-card)]">
      <Link
        to="/product/$id"
        params={{ id: product.id }}
        className="relative block aspect-square overflow-hidden bg-muted"
      >
        <StorageImage
          src={image}
          alt={product.name}
          loading="lazy"
          width={512}
          height={512}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.is_new_arrival && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-primary-foreground">
              New
            </span>
          )}
          {product.is_best_seller && (
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-gold-foreground">
              Bestseller
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            {product.code}
          </p>
          <p className="text-xs text-muted-foreground">
            {product.categories?.name}
          </p>
        </div>
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          className="font-display text-lg leading-snug hover:underline"
        >
          {product.name}
        </Link>
        <p className="text-xs text-muted-foreground">
          {product.color} · Packet of {product.packet_size} ·{" "}
          {outOfStock ? (
            <span className="text-destructive">Out of stock</span>
          ) : (
            <span>{product.stock} packets available</span>
          )}
        </p>
        <p className="mt-1 text-base font-medium">
          {formatPrice(Number(product.price))}
          <span className="text-xs font-normal text-muted-foreground">
            {" "}
            / packet
          </span>
        </p>

        {!account ? (
          <Button asChild size="sm" variant="outline" className="mt-3">
            <Link to="/auth">
              <LogIn className="mr-1.5 h-3.5 w-3.5" />
              Sign in to Order
            </Link>
          </Button>
        ) : (
          <div className="mt-3 flex items-center gap-2">
            <QtyStepper value={qty} onChange={setQty} max={product.stock} size="sm" />
            <Button
              size="sm"
              className="flex-1"
              disabled={outOfStock}
              onClick={handleAdd}
            >
              <ShoppingBag className="mr-1.5 h-3.5 w-3.5" />
              Add to Cart
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
