import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export interface Account {
  userId: string;
  email: string | null;
  profile: Tables<"profiles"> | null;
  isAdmin: boolean;
}

export function useAccount() {
  return useQuery({
    queryKey: ["account"],
    staleTime: 60_000,
    queryFn: async (): Promise<Account | null> => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return null;
      const userId = data.user.id;
      const [{ data: profile }, { data: roles }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", userId),
      ]);
      return {
        userId,
        email: data.user.email ?? null,
        profile: profile ?? null,
        isAdmin: (roles ?? []).some((r) => r.role === "admin"),
      };
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
}
