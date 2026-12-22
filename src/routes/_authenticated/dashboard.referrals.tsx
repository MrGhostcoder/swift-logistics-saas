import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Copy, Gift, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeletons } from "@/components/brand";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/useAuth";
import { formatDate } from "@/lib/swift";
import { activeReferralCoins } from "@/lib/referral-balance";

export const Route = createFileRoute("/_authenticated/dashboard/referrals")({
  head: () => ({ meta: [{ title: "Referrals — SwiftTrack" }, { name: "description", content: "Invite users and earn wallet coin bonuses." }] }),
  component: ReferralsPage,
});

function ReferralsPage() {
  const { user } = useSession();
  const data = useQuery({
    queryKey: ["referrals", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [code, invited, rewards] = await Promise.all([
        supabase.rpc("my_referral_code"),
        supabase.from("referrals").select("invitee_id", { count: "exact", head: true }).eq("inviter_id", user!.id),
        supabase.from("referral_rewards").select("*").eq("inviter_id", user!.id).order("created_at", { ascending: false }),
      ]);
      if (code.error) throw code.error;
      if (invited.error) throw invited.error;
      if (rewards.error) throw rewards.error;
      return { code: code.data as string, invited: invited.count ?? 0, rewards: rewards.data };
    },
  });
  const link = data.data ? `${window.location.origin}/signup?ref=${data.data.code}` : "";
  const earned = activeReferralCoins(data.data?.rewards ?? []);
  const coins = (n: number) => `${n.toLocaleString(undefined, { maximumFractionDigits: 2 })} coins`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Referrals</h1>
      <section className="surface bg-gradient-to-br from-primary/15 to-card p-6">
        <h2 className="font-bold">Invite friends, earn 10%</h2>
        <p className="mt-1 text-sm text-muted-foreground">Get 10% in wallet coins whenever someone you invite has a USDT top-up approved.</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <code className="min-w-0 flex-1 break-all rounded-xl border border-border bg-card p-3 text-xs">{link || "Loading…"}</code>
          <Button disabled={!link} onClick={() => { navigator.clipboard.writeText(link); toast.success("Invite link copied"); }}>
            <Copy className="mr-2 h-4 w-4" /> Copy link
          </Button>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="surface p-5"><Users className="h-5 w-5 text-primary" /><p className="mt-2 text-3xl font-extrabold">{data.data?.invited ?? 0}</p><p className="text-sm text-muted-foreground">Invited users</p></div>
        <div className="surface p-5"><Gift className="h-5 w-5 text-primary" /><p className="mt-2 text-3xl font-extrabold">{coins(earned)}</p><p className="text-sm text-muted-foreground">Bonus earned, added to your wallet</p></div>
      </div>
      <section>
        <h2 className="mb-3 font-bold">Bonus history</h2>
        {data.isLoading ? <Skeletons rows={3} /> : (data.data?.rewards ?? []).length === 0 ? (
          <EmptyState icon={Gift} title="No bonuses yet" description="Bonuses appear after invited users’ top-ups are approved." />
        ) : (
          <div className="surface divide-y divide-border">
            {data.data!.rewards.map((r) => (
              <div key={r.topup_id} className="flex justify-between p-4 text-sm">
                <span>Approved invited-user top-up</span>
                <span className="text-right"><b className={r.reversed_at ? "text-muted-foreground line-through" : "text-success"}>+{coins(Number(r.amount))}</b><br /><span className="text-xs text-muted-foreground">{formatDate(r.created_at)}</span></span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
