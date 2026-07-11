import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/ProductCard";
import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { StorageImage } from "@/components/StorageImage";
import { fetchProducts, fetchCategories, primaryImage } from "@/lib/catalog";
import heroImage from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SHIVANI TRADERS — Premium Ladies Footwear Wholesale" },
      {
        name: "description",
        content:
          "Premium ladies footwear wholesale for retailers across India. Browse heels, sandals, flats, sneakers, juttis and more from Shivani Traders.",
      },
      { property: "og:title", content: "SHIVANI TRADERS — Premium Ladies Footwear Wholesale" },
      {
        property: "og:description",
        content:
          "Wholesale ladies footwear collection for approved dealers. Browse the complete range and order by packet.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState("");
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  const newArrivals = useMemo(
    () => products.filter((p) => p.is_new_arrival).slice(0, 12),
    [products],
  );
  const bestSellers = useMemo(
    () => products.filter((p) => p.is_best_seller).slice(0, 12),
    [products],
  );
  const featured = useMemo(
    () => products.filter((p) => p.is_featured).slice(0, 8),
    [products],
  );

  const submitHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: "/catalog",
      search: { q: heroQuery || undefined, category: undefined },
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader transparent />
      <main className="flex-1">
        {/* HERO */}
        <section className="relative -mt-16 min-h-[92vh] w-full overflow-hidden">
          <img
            src={heroImage}
            alt="Premium ladies footwear collection"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/30 to-white/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-transparent to-transparent" />

          <div className="relative mx-auto flex min-h-[92vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-32 sm:px-6 md:justify-center md:pb-24 md:pt-40">
            <div className="max-w-2xl animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-white/60 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.35em] text-foreground/80 backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-gold" />
                Wholesale · Since 2010
              </p>
              <h1 className="mt-6 font-display text-5xl leading-[1.02] text-foreground text-balance sm:text-6xl md:text-7xl lg:text-[5.5rem]">
                Premium Ladies
                <br />
                <span className="italic text-gold">Footwear</span> Wholesale
              </h1>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-foreground/70">
                Discover a meticulously curated collection built for retailers
                who demand craftsmanship, consistency and category-leading margins.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="w-full bg-foreground text-background hover:bg-foreground/90 sm:w-auto">
                  <Link to="/home">
                    <ShoppingBag className="mr-2 h-4 w-4" /> Browse Products
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full border-foreground/25 bg-white/60 backdrop-blur-md hover:bg-white sm:w-auto"
                >
                  <Link to="/catalog">
                    Explore Catalog <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              {/* Large search bar */}
              <form
                onSubmit={submitHeroSearch}
                className="mt-10 flex w-full max-w-2xl items-center gap-2 rounded-full border border-foreground/10 bg-white/80 p-2 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.35)] backdrop-blur-xl"
              >
                <Search className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
                <Input
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search heels, sandals, juttis, code…"
                  className="flex-1 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="rounded-full bg-foreground px-5 text-background hover:bg-foreground/90"
                >
                  Search
                </Button>
              </form>
            </div>
          </div>
        </section>

        {/* SHOP BY CATEGORY */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
            <SectionHeader
              eyebrow="Collections"
              title="Shop by Category"
              subtitle="Curated silhouettes across every occasion."
            />
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {categories.map((c) => {
                const catImg =
                  products.find((p) => p.category_id === c.id && primaryImage(p))
                    ?.product_images?.[0]?.url ?? "";
                return (
                  <Link
                    key={c.id}
                    to="/catalog"
                    search={{ category: c.slug, q: undefined }}
                    className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-border/60 bg-muted"
                  >
                    {catImg ? (
                      <StorageImage
                        src={catImg}
                        alt={c.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div
                        className="h-full w-full"
                        style={{ background: "var(--gradient-hero)" }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                      <div>
                        <p className="font-display text-xl leading-none text-white">
                          {c.name}
                        </p>
                        <p className="mt-1 text-[10px] uppercase tracking-widest text-white/80">
                          Shop now
                        </p>
                      </div>
                      <div className="rounded-full bg-white/95 p-2 opacity-0 transition-opacity group-hover:opacity-100">
                        <ArrowRight className="h-4 w-4 text-foreground" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* NEW ARRIVALS */}
        {newArrivals.length > 0 && (
          <ProductSlider
            eyebrow="Just In"
            title="New Arrivals"
            subtitle="The freshest additions to our wholesale catalog."
            products={newArrivals}
          />
        )}

        {/* BEST SELLERS */}
        {bestSellers.length > 0 && (
          <ProductSlider
            eyebrow="Dealer Favourites"
            title="Best Sellers"
            subtitle="Consistently top-performing styles across India."
            products={bestSellers}
            muted
          />
        )}

        {/* FEATURED */}
        {featured.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
            <div className="flex items-end justify-between gap-6">
              <SectionHeader
                eyebrow="Editor's Pick"
                title="Featured Collection"
                subtitle="Signature pieces defining the season."
              />
              <Link
                to="/catalog"
                className="hidden shrink-0 text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground sm:inline"
              >
                View all →
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* WHY CHOOSE */}
        <section className="border-y border-border bg-muted/20">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
            <SectionHeader
              eyebrow="The Shivani Advantage"
              title="Why Choose SHIVANI TRADERS"
              subtitle="Built on trust, refined by two decades of wholesale expertise."
              center
            />
            <div className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-5 md:gap-8">
              {[
                { icon: Sparkles, title: "Premium Quality", desc: "Premium quality products with guaranteed standards." },
                { icon: ShoppingBag, title: "Wholesale Prices", desc: "Transparent packet pricing, real margins." },
                { icon: Truck, title: "Fast Delivery", desc: "Pan-India dispatch within 48 hours." },
                { icon: ShieldCheck, title: "Trusted Supplier", desc: "Serving retailers nationwide." },
                { icon: Layers, title: "Latest Collection", desc: "New drops every month, on-trend." },
              ].map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-white text-gold shadow-sm transition-all group-hover:scale-110 group-hover:shadow-[var(--shadow-card)]">
                    <Icon className="h-7 w-7" />
                  </div>
                  <p className="mt-4 font-display text-lg leading-tight">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* REVIEWS */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <SectionHeader
            eyebrow="Testimonials"
            title="What Our Dealers Say"
            subtitle="Real feedback from retailers across the country."
            center
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                name: "Priya Sharma",
                city: "Jaipur, Rajasthan",
                text: "The quality is consistently premium and margins are the best in the market. My customers keep coming back.",
              },
              {
                name: "Anil Verma",
                city: "Lucknow, UP",
                text: "Fast dispatch, honest packet counts and beautiful new arrivals every month. A truly reliable partner.",
              },
              {
                name: "Meena Patel",
                city: "Surat, Gujarat",
                text: "Been ordering for 3 years now. Shivani Traders is the gold standard for ladies footwear wholesale.",
              },
            ].map((r) => (
              <figure
                key={r.name}
                className="flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-6 shadow-[var(--shadow-card)]"
              >
                <div>
                  <div className="flex gap-0.5 text-gold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-4 font-display text-lg leading-snug text-foreground">
                    “{r.text}”
                  </blockquote>
                </div>
                <figcaption className="mt-6 border-t border-border/60 pt-4">
                  <p className="text-sm font-medium">{r.name}</p>
                  <p className="text-xs text-muted-foreground">{r.city}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ABOUT */}
        <section className="bg-foreground text-background">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 md:items-center md:py-24">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-gold">
                About Us
              </p>
              <h2 className="mt-4 font-display text-4xl leading-tight text-background sm:text-5xl">
                Crafted with intent.
                <br />
                <span className="italic text-gold">Delivered with trust.</span>
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-background/70">
                For nearly two decades, Shivani Traders has been a quiet
                powerhouse in India's ladies footwear wholesale industry. We
                partner directly with heritage manufacturers to bring you a
                curated range of heels, sandals, flats, juttis and more —
                built to move, priced to sell.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-background/70">
                Every packet dispatched carries our commitment to quality,
                consistency and the growth of the retailers we serve.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold/90">
                  <Link to="/catalog">Explore Catalog</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-background/30 bg-transparent text-background hover:bg-background hover:text-foreground">
                  <Link to="/auth" search={{ mode: "register" }}>
                    <UserPlus className="mr-2 h-4 w-4" /> Become a Dealer
                  </Link>
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { k: "15+", v: "Years of Trust" },
                { k: "200+", v: "Active Dealers" },
                { k: "50+", v: "SKUs in Stock" },
                { k: "Fast", v: "Dispatch Time" },
                { k: "North", v: "States Served" },
                { k: "100%", v: "Guaranteed Product" },
              ].map((s) => (
                <div
                  key={s.v}
                  className="rounded-2xl border border-background/15 bg-background/5 p-5 backdrop-blur"
                >
                  <p className="font-display text-3xl text-gold">{s.k}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-background/60">
                    {s.v}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
  center = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-gold">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl md:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-sm text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}

function ProductSlider({
  eyebrow,
  title,
  subtitle,
  products,
  muted = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  products: import("@/lib/catalog").Product[];
  muted?: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const amt = el.clientWidth * 0.85;
    el.scrollBy({ left: dir === "left" ? -amt : amt, behavior: "smooth" });
  };

  return (
    <section className={muted ? "bg-muted/30" : ""}>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <div className="flex items-center gap-2">
            <Link
              to="/catalog"
              className="hidden text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground sm:inline"
            >
              View all →
            </Link>
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll("left")}
              aria-label="Scroll left"
              className="rounded-full"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll("right")}
              aria-label="Scroll right"
              className="rounded-full"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-6"
        >
          {products.map((p) => (
            <div
              key={p.id}
              className="w-[70%] shrink-0 snap-start sm:w-[45%] md:w-[30%] lg:w-[23%]"
            >
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="font-display text-2xl leading-none">SHIVANI</p>
          <p className="font-display text-[10px] tracking-[0.35em] text-muted-foreground">
            TRADERS
          </p>
          <p className="mt-4 max-w-xs text-xs leading-relaxed text-muted-foreground">
            Premium ladies footwear wholesale for retailers across India since 2010.
          </p>
        </div>

        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-muted-foreground">
            Contact
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2 text-foreground/80">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href="tel:+917006453464" className="hover:text-foreground">
                +91 7006453464
              </a>
            </li>
            <li className="flex items-start gap-2 text-foreground/80">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a
                href="https://wa.me/917006453464"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground"
              >
                WhatsApp Us
              </a>
            </li>
            <li className="flex items-start gap-2 text-foreground/80">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a
                href="mailto:shivanitraders1234@gmail.com"
                className="hover:text-foreground"
              >
                shivanitraders397@gmail.com
              </a>
            </li>
            <li className="flex items-start gap-2 text-foreground/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>paherian mohalla, jammu</span>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-muted-foreground">
            Company
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link to="/home" className="text-foreground/80 hover:text-foreground">
                Home
              </Link>
            </li>
            <li>
              <Link to="/catalog" className="text-foreground/80 hover:text-foreground">
                Catalog
              </Link>
            </li>
            <li>
              <a href="#" className="text-foreground/80 hover:text-foreground">
                Terms & Conditions
              </a>
            </li>
            <li>
              <a href="#" className="text-foreground/80 hover:text-foreground">
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-muted-foreground">
            Dealer Access
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-foreground"
              >
                <LogIn className="h-3.5 w-3.5" /> Dealer Login
              </Link>
            </li>
            <li>
              <Link
                to="/auth"
                search={{ mode: "register" }}
                className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-foreground"
              >
                <UserPlus className="h-3.5 w-3.5" /> Dealer Sign Up
              </Link>
            </li>
            <li>
              <Link
                to="/admin-login"
                className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-foreground"
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Admin Login
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} Shivani Traders. All rights reserved.</p>
          <p>Handcrafted for wholesale excellence.</p>
        </div>
      </div>
    </footer>
  );
}
