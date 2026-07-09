import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin-login")({
  component: AdminLoginPage,
});

const loginSchema = z.object({
  email: z.string().trim().email({ message: "Enter a valid email" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

async function currentUserIsAdmin(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  return !!data;
}

function AdminLoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      if (await currentUserIsAdmin(data.user.id)) {
        navigate({ to: "/admin", replace: true });
      }
    })();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = loginSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error || !data.user) {
      setLoading(false);
      toast.error(
        error?.message.includes("Invalid login credentials")
          ? "Incorrect email or password"
          : error?.message ?? "Sign in failed",
      );
      return;
    }
    const isAdmin = await currentUserIsAdmin(data.user.id);
    if (!isAdmin) {
      await supabase.auth.signOut();
      setLoading(false);
      toast.error("This account is not an administrator");
      return;
    }
    setLoading(false);
    navigate({ to: "/admin", replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md animate-fade-up">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="font-display text-3xl tracking-wide">Admin Portal</p>
          <p className="mt-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Shivani Traders
          </p>
        </div>

        <div className="mt-8 rounded-lg border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">Admin Email</Label>
              <Input id="admin-email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign In as Admin"}
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Not an admin?{" "}
            <Link to="/auth" className="underline hover:text-foreground">
              Dealer sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            ← Back to website
          </Link>
        </p>
      </div>
    </div>
  );
}
