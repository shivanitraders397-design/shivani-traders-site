import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <p className="font-display text-3xl tracking-wide">Veloura</p>
        <Button asChild variant="outline">
          <Link to="/auth">Dealer Sign In</Link>
        </Button>
      </header>

      <main className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-12 md:grid-cols-2 md:py-20">
        <div className="animate-fade-up">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent-foreground">
            Wholesale · By Invitation
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] text-balance md:text-6xl">
            Ladies footwear, crafted for your storefront.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
            Veloura is a private ordering platform for approved retail partners.
            Browse the full collection, order by packet, and track every
            delivery — from jutti to stiletto.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/auth">
                Sign In <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/auth" search={{ mode: "register" }}>
                Apply for Dealership
              </Link>
            </Button>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">
            No public shopping — catalog access is reserved for approved dealers.
          </p>
        </div>

        <div className="overflow-hidden rounded-lg shadow-[var(--shadow-elegant)] animate-fade-in">
          <img
            src={heroImage}
            alt="Veloura premium ladies footwear collection"
            width={1600}
            height={800}
            className="h-full w-full object-cover"
          />
        </div>
      </main>
    </div>
  );
}
