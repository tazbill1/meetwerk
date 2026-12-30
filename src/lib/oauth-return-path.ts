/** Returns a safe same-origin path to go back to after sign-in, or "/" when the value is not one. */
export function oauthReturnPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return "/";
  const origin = "https://app.invalid";
  try {
    const target = new URL(value, origin);
    if (target.origin !== origin || target.pathname.startsWith("//")) return "/";
    return target.pathname + target.search + target.hash;
  } catch {
    return "/";
  }
}

const KEY = "werk.signin.next";

export function rememberReturnPath(path: string) {
  try { sessionStorage.setItem(KEY, path); } catch { /* storage blocked */ }
}

export function takeReturnPath(): string | null {
  try {
    const value = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return value ? oauthReturnPath(value) : null;
  } catch {
    return null;
  }
}
