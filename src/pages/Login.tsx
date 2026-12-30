import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import AuthShell from "@/components/AuthShell";
import { oauthReturnPath, rememberReturnPath, takeReturnPath } from "@/lib/oauth-return-path";

const providerButton = "h-11 w-full justify-center gap-[10px] px-3 text-sm font-medium [&_svg]:size-[18px]";

const GoogleLogo = () => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
  </svg>
);

const Login = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const rawNext = params.get("next");
  const next = rawNext ? oauthReturnPath(rawNext) : null;
  const [email, setEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onSession = (userEmail: string | null | undefined, signedIn: boolean) => {
      if (!signedIn) {
        setEmail(null);
        setChecking(false);
        return;
      }
      // Go back to where sign-in was requested from (e.g. the connection approval page).
      const target = next ?? takeReturnPath();
      if (target && target !== "/") {
        navigate(target, { replace: true });
        return;
      }
      setEmail(userEmail ?? "your account");
      setChecking(false);
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      onSession(session?.user.email, !!session);
    });
    supabase.auth.getSession().then(({ data }) => onSession(data.session?.user.email, !!data.session));
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next]);

  const signIn = async (provider: "google" | "lovable") => {
    setError(null);
    setBusy(true);
    if (next) rememberReturnPath(next);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/login`,
    });
    if (result.redirected) return;
    setBusy(false);
    if (result.error) setError("Sign-in didn't complete. Please try again.");
  };

  if (checking) {
    return (
      <AuthShell>
        <p className="text-sm text-slate-600">Checking your sign-in…</p>
      </AuthShell>
    );
  }

  if (email) {
    return (
      <AuthShell>
        <h1 className="text-2xl font-semibold">You're signed in</h1>
        <p className="mt-2 text-sm text-slate-600">Signed in as {email}.</p>
        <div className="mt-6 flex flex-col gap-3">
          <Button asChild className="h-11 w-full">
            <Link to="/">Go to the presentation</Link>
          </Button>
          <Button variant="outline" className="h-11 w-full" onClick={() => supabase.auth.signOut()}>
            Sign out
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="text-2xl font-semibold">Sign in to WerkandMe</h1>
      <p className="mt-2 text-sm text-slate-600">
        {next ? "Sign in to continue connecting your assistant." : "Sign in to connect an AI assistant to WerkandMe."}
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Button
          type="button"
          disabled={busy}
          onClick={() => signIn("google")}
          className={`${providerButton} border border-[#747775] bg-white text-[#1F1F1F] hover:bg-[#F2F2F2]`}
        >
          <GoogleLogo />
          Continue with Google
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => signIn("lovable")}
          className={`${providerButton} border-[#747775] bg-white text-[#1F1F1F] hover:bg-[#F2F2F2] hover:text-[#1F1F1F]`}
        >
          <LovableMark />
          Continue with Lovable
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}
    </AuthShell>
  );
};

export default Login;
