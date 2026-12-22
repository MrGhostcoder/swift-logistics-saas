import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Gift, RotateCcw, Undo2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, Skeletons } from "@/components/brand";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/swift";
import { activeReferralCoins } from "@/lib/referral-balance";

export const Route = createFileRoute("/_authenticated/admin/referrals")({
  head: () => ({ meta: [{ title: "Referral Bonuses — SwiftTrack Admin" }, { name: "description", content: "Review and manage referral bonuses." }] }),
  component: AdminReferrals,
});

const coins = (n: number) => `${n.toLocaleString(undefined, { maximumFractionDigits: 2 })} coins`;

function AdminReferrals() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const data = useQuery({
    queryKey: ["admin-referrals"],
    queryFn: async () => {
      const [refs, rewards, people] = await Promise.all([
        supabase.from("referrals").select("*").order("created_at", { ascending: false }),
        supabase.from("referral_rewards").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("id, full_name, email"),
      ]);
      for (const r of [refs, rewards, people]) if (r.error) throw r.error;
      const names = new Map((people.data ?? []).map((p) => [p.id, p.full_name || p.email]));
      return { refs: refs.data ?? [], rewards: rewards.data ?? [], name: (id: string) => names.get(id) ?? "Unknown user" };
    },
  });
  const toggle = useMutation({
    mutationFn: async ({ id, reverse }: { id: string; reverse: boolean }) => {
      const note = reverse ? window.prompt("Reason for reversing this bonus?") : null;
      if (reverse && note === null) return false;
      const { error } = await supabase.rpc("admin_set_referral_reward", { _topup_id: id, _reverse: reverse, _note: note ?? "" });
      if (error) throw error;
      return true;
    },
    onSuccess: (done, v) => {
      if (!done) return;
      toast.success(v.reverse ? "Bonus reversed" : "Bonus restored");
      qc.invalidateQueries({ queryKey: ["admin-referrals"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (data.isLoading) return <Skeletons rows={4} />;
  if (data.isError || !data.data) return <EmptyState icon={Gift} title="Could not load referral bonuses" description="Please refresh the page to try again." />;
  const d = data.data;
  const active = d.rewards.filter((r) => !r.reversed_at);
  const term = q.trim().toLowerCase();
  const rows = d.rewards.filter((r) => !term || `${d.name(r.inviter_id)} ${d.name(r.invitee_id)}`.toLowerCase().includes(term));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Referral Bonuses</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Users} value={String(d.refs.length)} label="Referred users" />
        <Stat icon={Gift} value={String(active.length)} label="Active bonuses" />
        <Stat icon={Gift} value={coins(activeReferralCoins(d.rewards))} label="Coins paid" />
      </div>
      <Input placeholder="Search inviter or invited user" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
      {rows.length === 0 ? (
        <EmptyState icon={Gift} title="No referral bonuses" description="Bonuses appear when invited users’ top-ups are approved." />
      ) : (
        <div className="surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>{["Inviter", "Invited user", "Bonus", "Status", "Date", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.topup_id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium">{d.name(r.inviter_id)}</td>
                  <td className="px-4 py-3">{d.name(r.invitee_id)}</td>
                  <td className="px-4 py-3 font-semibold">{coins(Number(r.amount))}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r.reversed_at ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}>{r.reversed_at ? "Reversed" : "Credited"}</span>
                    {r.reversal_note && <p className="mt-1 text-xs text-muted-foreground">{r.reversal_note}</p>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(r.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" disabled={toggle.isPending} onClick={() => toggle.mutate({ id: r.topup_id, reverse: !r.reversed_at })}>
                      {r.reversed_at ? <><RotateCcw className="mr-1 h-4 w-4" />Restore</> : <><Undo2 className="mr-1 h-4 w-4" />Reverse</>}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ icon: Icon, value, label }: { icon: typeof Gift; value: string; label: string }) {
  return <div className="surface p-5"><Icon className="h-5 w-5 text-primary" /><p className="mt-2 text-2xl font-extrabold">{value}</p><p className="text-sm text-muted-foreground">{label}</p></div>;
}
