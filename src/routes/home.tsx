import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/ProductCard";
import { SiteHeader } from "@/components/SiteHeader";
import { fetchCategories, fetchProducts } from "@/lib/catalog";
import heroImage from "@/assets/hero.jpg";

export const Route = createFileRoute("/home")({
  component: HomePage,
});

function SectionHeading({ title, linkLabel }: { title: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <h2 className="font-display text-3xl">{title}</h2>
      {linkLabel && (
        <Link
          to="/catalog"
          className="text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground"
        >
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 4);
  const featured = products.filter((p) => p.is_featured).slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
      <section className="relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
          <div className="animate-fade-up">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent-foreground">
              Autumn / Winter Collection
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] text-balance md:text-5xl">
              Ladies footwear, crafted for your storefront.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Browse the Shivani Traders collection freely — from jutti to
              stiletto. Approved dealers can order by the packet in a few clicks.
            </p>
            <form
              className="mt-6 flex max-w-md gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                navigate({
                  to: "/catalog",
                  search: { q: query || undefined, category: undefined },
                });
              }}
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by code, name, category, color…"
                  className="bg-background pl-9"
                />
              </div>
              <Button type="submit">Search</Button>
            </form>
            <Button asChild variant="link" className="mt-4 px-0">
              <Link to="/catalog">
                Browse Full Catalog <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg shadow-[var(--shadow-elegant)] animate-fade-in">
            <img
              src={heroImage}
              alt="Shivani Traders new season collection"
              width={1600}
              height={800}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <SectionHeading title="Shop by Category" />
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

      {newArrivals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <SectionHeading title="New Arrivals" linkLabel="View all" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section className="bg-secondary/50 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeading title="Best Sellers" linkLabel="View all" />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {bestSellers.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <SectionHeading title="Featured Products" linkLabel="View all" />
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
