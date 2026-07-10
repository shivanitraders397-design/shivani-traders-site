import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, LogIn, ShoppingBag, ZoomIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ProductCard } from "@/components/ProductCard";
import { QtyStepper } from "@/components/QtyStepper";
import { SiteHeader } from "@/components/SiteHeader";
import { StorageImage } from "@/components/StorageImage";
import { useCart } from "@/lib/cart";
import { useAccount } from "@/lib/use-account";
import { formatPrice } from "@/lib/format";
import { fetchProduct, fetchProducts, primaryImage } from "@/lib/catalog";

export const Route = createFileRoute("/product/$id")({
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const [qty, setQty] = useState(1);
  const [activeIdx, setActiveIdx] = useState(0);
  const { addItem } = useCart();
  const { data: account } = useAccount();
  const navigate = useNavigate();
  const canOrder = !!account && (account.isAdmin || account.profile?.status === "approved");

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),
  });
  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const Shell = ({ children }: { children: React.ReactNode }) => (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
    </div>
  );

  if (isLoading) {
    return (
      <Shell>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid gap-10 md:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-lg bg-muted" />
            <div className="space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  if (!product) {
    return (
      <Shell>
        <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
          <h1 className="font-display text-3xl">Product not found</h1>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/catalog">Back to Catalog</Link>
          </Button>
        </div>
      </Shell>
    );
  }

  const images = [...(product.product_images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const activeImage = images[activeIdx]?.url ?? "";
  const related = products
    .filter((p) => p.id !== product.id && p.category_id === product.category_id)
    .slice(0, 4);
  const outOfStock = product.stock <= 0;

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
        imageUrl: primaryImage(product),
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
    <Shell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        to="/catalog"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Catalog
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div>
          <Dialog>
            <DialogTrigger asChild>
              <button
                className="group relative block w-full overflow-hidden rounded-lg border border-border bg-muted"
                aria-label="Zoom image"
              >
                <StorageImage
                  src={activeImage}
                  alt={product.name}
                  width={1024}
                  height={1024}
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-3 right-3 rounded-full bg-background/80 p-2 shadow">
                  <ZoomIn className="h-4 w-4" />
                </span>
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl p-2">
              <DialogTitle className="sr-only">{product.name}</DialogTitle>
              <StorageImage
                src={activeImage}
                alt={product.name}
                className="w-full rounded object-contain"
              />
            </DialogContent>
          </Dialog>

          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveIdx(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-md border ${
                    i === activeIdx ? "border-gold" : "border-border"
                  }`}
                >
                  <StorageImage
                    src={img.url}
                    alt={`${product.name} view ${i + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="animate-fade-up">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              {product.code}
            </p>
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
          <h1 className="mt-2 font-display text-4xl">{product.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {product.categories?.name} · {product.color}
          </p>

          {account ? (
            <p className="mt-6 text-3xl font-medium">
              {formatPrice(Number(product.price))}
              <span className="text-sm font-normal text-muted-foreground"> / packet</span>
            </p>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-gold/50 bg-gold-muted/40 px-4 py-3">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                Wholesale Price
              </p>
              <p className="mt-1 text-base font-medium">
                Login as Dealer to View Wholesale Price
              </p>
            </div>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-border p-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Packet Size</dt>
              <dd className="mt-0.5 font-medium">{product.packet_size} pairs</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Available Stock</dt>
              <dd className="mt-0.5 font-medium">
                {outOfStock ? (
                  <span className="text-destructive">Out of stock</span>
                ) : (
                  `${product.stock} packets`
                )}
              </dd>
            </div>
          </dl>

          {product.description && (
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          {!account ? (
            <div className="mt-8 rounded-lg border border-dashed border-border p-5 text-center">
              <p className="text-sm text-muted-foreground">
                Dealer sign-in required to place an order.
              </p>
              <div className="mt-3 flex justify-center gap-2">
                <Button asChild>
                  <Link to="/auth">
                    <LogIn className="mr-2 h-4 w-4" /> Dealer Login
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/auth" search={{ mode: "register" }}>Sign Up</Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-8 flex items-center gap-3">
                <QtyStepper value={qty} onChange={setQty} max={product.stock} />
                <Button
                  size="lg"
                  className="flex-1"
                  disabled={outOfStock}
                  onClick={handleAdd}
                >
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  Add {qty} {qty === 1 ? "Packet" : "Packets"} to Cart
                </Button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                = {qty * product.packet_size} pairs ·{" "}
                {formatPrice(qty * Number(product.price))}
              </p>
            </>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-3xl">Related Products</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
      </div>
    </Shell>
  );
}
