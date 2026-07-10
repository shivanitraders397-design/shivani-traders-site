import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { useAccount, useSignOut } from "@/lib/use-account";

const publicLinks = [
  { to: "/home", label: "Home" },
  { to: "/catalog", label: "Catalog" },
] as const;

export function SiteHeader({ transparent = false }: { transparent?: boolean }) {
  const { totalPackets } = useCart();
  const { data: account } = useAccount();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const signedIn = !!account;

  useEffect(() => {
    if (!transparent) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparent]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/catalog", search: { q: query || undefined, category: undefined } });
    setMobileOpen(false);
  };

  const solid = !transparent || scrolled;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        solid
          ? "border-b border-border/60 bg-background/85 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.02)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-6">
            <p className="font-display text-xl leading-tight">SHIVANI</p>
            <p className="font-display text-xs tracking-[0.35em] text-muted-foreground">TRADERS</p>
            <form onSubmit={submitSearch} className="mt-6">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search code, name, color…"
              />
            </form>
            <nav className="mt-6 flex flex-col gap-1">
              {publicLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm ${
                    pathname === l.to
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {l.label}
                </Link>
              ))}
              {signedIn && (
                <Link
                  to="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
                >
                  My Orders
                </Link>
              )}
              {account?.isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
                >
                  Admin Panel
                </Link>
              )}
              {!signedIn && (
                <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
                  <Button asChild size="sm" onClick={() => setMobileOpen(false)}>
                    <Link to="/auth">
                      <LogIn className="mr-2 h-4 w-4" /> Dealer Login
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline" onClick={() => setMobileOpen(false)}>
                    <Link to="/auth" search={{ mode: "register" }}>
                      <UserPlus className="mr-2 h-4 w-4" /> Dealer Sign Up
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link to="/admin-login">
                      <ShieldCheck className="mr-2 h-4 w-4" /> Admin Login
                    </Link>
                  </Button>
                </div>
              )}
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex items-baseline gap-1.5">
          <span className="font-display text-xl tracking-wide leading-none">SHIVANI</span>
          <span className="hidden font-display text-[10px] tracking-[0.35em] text-muted-foreground sm:inline">
            TRADERS
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {publicLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`rounded-md px-3 py-2 text-sm transition-colors ${
                pathname === l.to || (l.to === "/catalog" && pathname.startsWith("/product"))
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {signedIn && (
            <Link
              to="/orders"
              className={`rounded-md px-3 py-2 text-sm transition-colors ${
                pathname.startsWith("/orders")
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              My Orders
            </Link>
          )}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden max-w-xs flex-1 md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code, name, color…"
              className="pl-9"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Button asChild variant="ghost" size="icon" aria-label="Cart" className="relative">
            <Link to="/cart">
              <ShoppingBag className="h-5 w-5" />
              {totalPackets > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-gold-foreground">
                  {totalPackets}
                </span>
              )}
            </Link>
          </Button>

          {signedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Account">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-medium">
                    {account?.profile?.business_name || account?.email}
                  </p>
                  <p className="text-xs text-muted-foreground">{account?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/orders">
                    <Package className="mr-2 h-4 w-4" /> Order History
                  </Link>
                </DropdownMenuItem>
                {account?.isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin">
                      <LayoutDashboard className="mr-2 h-4 w-4" /> Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void signOut()}>
                  <LogOut className="mr-2 h-4 w-4" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden md:flex items-center gap-1">
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth">Dealer Login</Link>
              </Button>
              <Button asChild size="sm" className="bg-foreground text-background hover:bg-foreground/90">
                <Link to="/auth" search={{ mode: "register" }}>Sign Up</Link>
              </Button>
              <Button asChild variant="ghost" size="icon" aria-label="Admin Login">
                <Link to="/admin-login">
                  <ShieldCheck className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
