import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DashboardShell } from "@/components/DashboardShell";
import { SupportButton } from "@/components/brand";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

function ReferralClaim() {
  useEffect(() => {
    const code = localStorage.getItem("swift_ref");
    if (!code) return;
    supabase.rpc("claim_referral", { _code: code }).then(({ error }) => {
      if (!error) localStorage.removeItem("swift_ref");
    });
  }, []);
  return null;
}

const nav = [
  { to: "/dashboard", label: "Overview" },
  { to: "/dashboard/tracking", label: "Tracking Codes" },
  { to: "/dashboard/wallet", label: "Wallet" },
  { to: "/dashboard/referrals", label: "Referrals" },
  { to: "/dashboard/payments", label: "Payments" },
  { to: "/dashboard/messages", label: "Messages" },
  { to: "/dashboard/notifications", label: "Notifications" },
  { to: "/dashboard/settings", label: "Settings" },
];

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: () => (
    <>
      <DashboardShell nav={nav}>
        <Outlet />
      </DashboardShell>
      <ReferralClaim />
      <SupportButton />
    </>
  ),
});
