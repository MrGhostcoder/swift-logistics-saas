import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthShell, FreeTrackingBadge } from "@/components/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { GoogleButton } from "@/components/GoogleButton";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create Account — SwiftTrack" },
      {
        name: "description",
        content: "Create a free SwiftTrack account to issue tracking codes and manage deliveries.",
      },
      { property: "og:title", content: "Create Account — SwiftTrack" },
      { property: "og:description", content: "Start issuing shipment tracking codes in minutes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);
  const [referral, setReferral] = useState("");
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref")?.trim().toLowerCase() || localStorage.getItem("swift_ref") || "";
    if (/^[a-f0-9]{32}$/.test(code)) { localStorage.setItem("swift_ref", code); setReferral(code); }
  }, []);

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: form.full_name, phone: form.phone, ...(referral ? { referral_code: referral } : {}) },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Account created — your free tracking code is ready!");
    navigate({ to: "/dashboard" });
  }

  return (
    <AuthShell>
        <div className="surface p-7">
          <h1 className="text-2xl font-extrabold">Create your account</h1>
          <div className="mt-4">
            <FreeTrackingBadge />
          </div>
          {referral && <p className="mt-3 rounded-xl bg-primary/10 p-3 text-sm font-medium text-primary">You were invited to SwiftTrack.</p>}
          <div className="mt-6">
            <GoogleButton label="Sign up with Google" />
          </div>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
          </div>
          <form className="space-y-4" onSubmit={submit}>
            {(
              [
                { key: "full_name", label: "Full Name", type: "text" },
                { key: "email", label: "Email", type: "email" },
                { key: "phone", label: "Phone Number", type: "tel" },
                { key: "password", label: "Password", type: "password" },
                { key: "confirm", label: "Confirm Password", type: "password" },
              ] as const
            ).map((f) => (
              <div key={f.key}>
                <Label htmlFor={f.key}>{f.label}</Label>
                {f.type === "password" ? <PasswordInput
                  id={f.key}
                  autoComplete="new-password"
                  required
                  value={form[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="mt-1.5"
                /> : <Input
                  id={f.key}
                  type={f.type}
                  required
                  value={form[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="mt-1.5"
                />}
              </div>
            ))}
            <Button className="w-full" size="lg" disabled={loading}>
              {loading ? "Creating account…" : "Create Account"}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary">
              Log in
            </Link>
          </p>
        </div>
    </AuthShell>
  );
}
