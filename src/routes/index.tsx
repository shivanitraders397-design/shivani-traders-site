import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, LogIn, Package, ShieldCheck, ShoppingBag, Sparkles, Truck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { SiteHeader } from "@/components/SiteHeader";
import { fetchProducts, fetchCategories } from "@/lib/catalog";
import heroImage from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  const featured = products.filter((p) => p.is_featured || p.is_best_seller).slice(0, 8);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
            <div className="animate-fade-up">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent-foreground">
                Wholesale · Ladies Footwear
              </p>
              <h1 className="mt-4 font-display text-5xl leading-[1.05] text-balance md:text-6xl">
                SHIVANI TRADERS
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                Premium ladies footwear for retailers across India. Browse the
                complete collection freely — approved dealers can order by
                packet in a few clicks.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link to="/home">
                    <ShoppingBag className="mr-2 h-4 w-4" /> Browse Products
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                  <Link to="/catalog">
                    Explore Catalog <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border/60 pt-6">
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                >
                  <LogIn className="h-3.5 w-3.5" /> Dealer Login
                </Link>
                <Link
                  to="/auth"
                  search={{ mode: "register" }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                >
                  <UserPlus className="h-3.5 w-3.5" /> Apply for Dealership
                </Link>
                <Link
                  to="/admin-login"
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Admin
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg shadow-[var(--shadow-elegant)] animate-fade-in">
              <img
                src={heroImage}
                alt="Shivani Traders premium ladies footwear collection"
                width={1600}
                height={800}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {categories.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="font-display text-3xl">Shop by Category</h2>
              <Link
                to="/catalog"
                className="text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground"
              >
                View all →
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to="/catalog"
                  search={{ category: c.slug, q: undefined }}
                  className="rounded-full border border-border px-5 py-2.5 text-sm transition-colors hover:border-gold hover:bg-gold-muted"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="font-display text-3xl">Featured & Bestsellers</h2>
              <Link
                to="/catalog"
                className="text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>
      <footer className="border-t border-border py-8">
        <p className="text-center text-xs uppercase tracking-widest text-muted-foreground">
          Shivani Traders · Ladies Footwear Wholesale
        </p>
      </footer>
    </div>
  );
}
