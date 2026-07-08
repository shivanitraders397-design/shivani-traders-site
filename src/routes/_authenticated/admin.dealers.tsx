import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Pencil, Search, ShieldX, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/format";
import type { Enums, Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/admin/dealers")({
  component: AdminDealers,
});

type Profile = Tables<"profiles">;
type DealerStatus = Enums<"dealer_status">;

const statusStyles: Record<DealerStatus, string> = {
  pending: "bg-gold-muted text-accent-foreground",
  approved: "bg-gold text-gold-foreground",
  blocked: "bg-destructive/10 text-destructive",
};

function AdminDealers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Profile | null>(null);
  const [form, setForm] = useState({
    business_name: "",
    contact_name: "",
    phone: "",
    address: "",
    city: "",
  });

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ["admin-dealers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-dealers"] });

  const setStatus = async (p: Profile, status: DealerStatus) => {
    const { error } = await supabase.from("profiles").update({ status }).eq("id", p.id);
    if (error) {
      toast.error("Could not update dealer");
      return;
    }
    toast.success(
      status === "approved"
        ? `${p.business_name || p.email} approved`
        : `${p.business_name || p.email} ${status}`,
    );
    invalidate();
  };

  const deleteDealer = async (p: Profile) => {
    if (
      !confirm(
        `Delete dealer ${p.business_name || p.email}? They will lose access to the catalog.`,
      )
    )
      return;
    const { error } = await supabase.from("profiles").delete().eq("id", p.id);
    if (error) {
      toast.error("Could not delete dealer");
      return;
    }
    toast.success("Dealer deleted");
    invalidate();
  };

  const openEdit = (p: Profile) => {
    setEditing(p);
    setForm({
      business_name: p.business_name,
      contact_name: p.contact_name,
      phone: p.phone ?? "",
      address: p.address,
      city: p.city,
    });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const { error } = await supabase.from("profiles").update(form).eq("id", editing.id);
    if (error) {
      toast.error("Could not save changes");
      return;
    }
    toast.success("Dealer updated");
    setEditing(null);
    invalidate();
  };

  const filtered = profiles.filter((p) =>
    [p.business_name, p.contact_name, p.email ?? "", p.phone ?? "", p.city]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-3xl">Dealers</h1>

      <div className="relative mt-5 max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search dealers…"
          className="pl-9"
        />
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-border">
        {isLoading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Loading dealers…</p>
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">No dealers found.</p>
        ) : (
          filtered.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center gap-3 border-b border-border p-4 last:border-b-0"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {p.business_name || "—"}{" "}
                  <span
                    className={`ml-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${statusStyles[p.status]}`}
                  >
                    {p.status}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {p.contact_name} · {p.email} · {p.phone || "no phone"} · Joined{" "}
                  {formatDate(p.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {p.status !== "approved" && (
                  <Button size="sm" onClick={() => void setStatus(p, "approved")}>
                    <Check className="mr-1 h-3.5 w-3.5" /> Approve
                  </Button>
                )}
                {p.status !== "blocked" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void setStatus(p, "blocked")}
                  >
                    <ShieldX className="mr-1 h-3.5 w-3.5" /> Block
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="View orders"
                  asChild
                >
                  <Link
                    to="/admin/orders"
                    search={{ q: p.business_name || p.email || "" }}
                    title="View orders"
                    className="text-xs underline"
                  >
                    Orders
                  </Link>
                </Button>
                <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => openEdit(p)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete"
                  onClick={() => void deleteDealer(p)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Edit Dealer</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Business Name</Label>
              <Input
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                maxLength={120}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Contact Person</Label>
              <Input
                value={form.contact_name}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                maxLength={120}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  maxLength={20}
                />
              </div>
              <div className="space-y-1.5">
                <Label>City</Label>
                <Input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  maxLength={100}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                maxLength={500}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
