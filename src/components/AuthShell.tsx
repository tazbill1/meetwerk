import type { ReactNode } from "react";
import logo from "@/assets/werkandme-logo.png";

const AuthShell = ({ children }: { children: ReactNode }) => (
  <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[hsl(var(--werk-dark))] via-[hsl(var(--werk-navy))] to-[hsl(var(--werk-blue))] p-6">
    <div className="w-full max-w-md rounded-2xl bg-white p-8 text-[hsl(var(--werk-dark))] shadow-2xl">
      <img src={logo} alt="WerkandMe" className="mb-6 h-10 w-auto" />
      {children}
    </div>
  </main>
);

export default AuthShell;
