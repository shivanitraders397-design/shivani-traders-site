import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Clock, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DealerHeader } from "@/components/DealerHeader";
import { CartProvider } from "@/lib/cart";
import { useAccount, useSignOut } from "@/lib/use-account";

export const Route = createFileRoute("/_authenticated/_shop")({
  component: ShopLayout,
});

function StatusScreen({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  const signOut = useSignOut();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center animate-fade-up">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-gold-muted text-accent-foreground">
          {icon}
        </div>
        <h1 className="font-display text-3xl">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
        <Button variant="outline" className="mt-8" onClick={() => void signOut()}>
          Sign Out
        </Button>
      </div>
    </div>
  );
}

function ShopLayout() {
  const { data: account, isLoading } = useAccount();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-display text-2xl tracking-widest text-muted-foreground animate-pulse">
          Veloura
        </p>
      </div>
    );
  }

  const status = account?.profile?.status;

  if (!account?.isAdmin && status === "pending") {
    return (
      <StatusScreen
        icon={<Clock className="h-6 w-6" />}
        title="Awaiting Approval"
        body="Your dealer account has been created and is pending review. You will be able to browse the catalog and place orders once an administrator approves your account."
      />
    );
  }

  if (!account?.isAdmin && status === "blocked") {
    return (
      <StatusScreen
        icon={<ShieldX className="h-6 w-6" />}
        title="Account Blocked"
        body="Your dealer account is currently blocked. Please contact your account manager for assistance."
      />
    );
  }

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <DealerHeader />
        <main className="flex-1">
          <Outlet />
        </main>
        <footer className="border-t border-border py-8">
          <p className="text-center text-xs uppercase tracking-widest text-muted-foreground">
            Veloura · Wholesale Dealer Portal
          </p>
        </footer>
      </div>
    </CartProvider>
  );
}
