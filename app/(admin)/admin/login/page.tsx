import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-950 px-5">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute -top-40 end-0 h-[500px] w-[500px] rounded-full bg-brand-500/30 blur-[120px]" />
      <div className="relative w-full max-w-md rounded-3xl bg-white p-9 shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-full.png" alt="Sky Soft" className="mx-auto h-28 w-auto" />
        <h1 className="mt-6 text-center text-2xl font-bold">Admin sign in</h1>
        <p className="mt-1 text-center text-sm text-muted">Manage case studies, blog articles and website content.</p>
        <LoginForm />
      </div>
    </div>
  );
}
