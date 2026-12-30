import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import AuthShell from "@/components/AuthShell";

type Details = Awaited<ReturnType<typeof supabase.auth.oauth.getAuthorizationDetails>>["data"];

const scopeLabel = (scope: string) =>
  ({ openid: "Confirm who you are", profile: "Share your basic profile", email: "Share your email address" })[scope] ??
  `Additional permission requested: ${scope}`;

const OAuthConsent = () => {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<Details>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toLogin = () => {
    const next = window.location.pathname + window.location.search;
    window.location.href = "/login?next=" + encodeURIComponent(next);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) {
        setError("This connection link is incomplete. Start the connection again from your assistant.");
        return;
      }
      const { data: sess } = await supabase.auth.getSession();
      if (!active) return;
      if (!sess.session) return toLogin();
      setEmail(sess.session.user.email ?? "");
      const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (error) {
        setError("This connection request has expired or is no longer valid. Start the connection again from your assistant.");
        return;
      }
      const anyData = data as { redirect_url?: string; redirect_to?: string; client?: unknown } | null;
      const immediate = anyData?.redirect_url ?? anyData?.redirect_to;
      if (immediate && !anyData?.client) {
        window.location.href = immediate;
        return;
      }
      setDetails(data);
    })().catch(() => active && setError("Something went wrong loading this connection request. Please try again."));
    return () => {
      active = false;
    };
  }, [authorizationId]);

  const decide = async (approve: boolean) => {
    setBusy(true);
    setActionError(null);
    try {
      const { data, error } = approve
        ? await supabase.auth.oauth.approveAuthorization(authorizationId)
        : await supabase.auth.oauth.denyAuthorization(authorizationId);
      const result = data as { redirect_url?: string; redirect_to?: string } | null;
      const target = result?.redirect_url ?? result?.redirect_to;
      if (error || !target) throw new Error("no redirect");
      window.location.href = target;
    } catch {
      setBusy(false);
      setActionError(approve ? "Couldn't approve the connection. Please try again." : "Couldn't cancel the connection. Please try again.");
    }
  };

  const switchAccount = async () => {
    await supabase.auth.signOut();
    toLogin();
  };

  if (error) {
    return (
      <AuthShell>
        <h1 className="text-2xl font-semibold">Can't complete this connection</h1>
        <p role="alert" className="mt-2 text-sm text-slate-600">{error}</p>
      </AuthShell>
    );
  }

  if (!details) {
    return (
      <AuthShell>
        <p className="text-sm text-slate-600">Loading connection request…</p>
      </AuthShell>
    );
  }

  const info = details as { client?: { name?: string }; redirect_uri?: string; scope?: string };
  const clientName = info.client?.name || "An app";
  const scopes = (info.scope ?? "").split(/\s+/).filter(Boolean);
  let redirectHost = "";
  try {
    redirectHost = info.redirect_uri ? new URL(info.redirect_uri).host : "";
  } catch {
    redirectHost = info.redirect_uri ?? "";
  }

  return (
    <AuthShell>
      <h1 className="text-2xl font-semibold">Connect {clientName} to WerkandMe</h1>
      <p className="mt-2 text-sm text-slate-600">
        {clientName} will be able to use WerkandMe's turnover calculator and pitch summary while you are signed in.
      </p>

      <dl className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
        <div>
          <dt className="text-slate-500">Signed in as</dt>
          <dd className="font-medium">
            {email || "your account"}{" "}
            <button type="button" onClick={switchAccount} className="ml-1 text-[hsl(var(--werk-blue))] underline">
              Switch account
            </button>
          </dd>
        </div>
        {redirectHost && (
          <div>
            <dt className="text-slate-500">Returns to</dt>
            <dd className="break-all font-medium">{redirectHost}</dd>
          </div>
        )}
        {scopes.length > 0 && (
          <div>
            <dt className="text-slate-500">It will</dt>
            <dd>
              <ul className="list-disc pl-5 font-medium">
                {scopes.map((s) => (
                  <li key={s}>{scopeLabel(s)}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>

      <p className="mt-4 text-xs text-slate-500">This does not bypass this app's permissions.</p>

      {actionError && (
        <p role="alert" className="mt-3 text-sm text-red-600">{actionError}</p>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <Button className="h-11 w-full" disabled={busy} onClick={() => decide(true)}>
          Approve
        </Button>
        <Button variant="outline" className="h-11 w-full" disabled={busy} onClick={() => decide(false)}>
          Cancel connection
        </Button>
      </div>
    </AuthShell>
  );
};

export default OAuthConsent;
