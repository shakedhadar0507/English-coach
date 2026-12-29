import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/server/session";
import { issueFormToken } from "@/lib/server/form-token";
import { mailConfigured } from "@/lib/server/mail";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ invite?: string; forgot?: string; deleted?: string }> }) {
  const { invite, forgot, deleted } = await searchParams;
  if (await getSessionUser()) redirect("/");
  return (
    <main className="min-h-dvh flex items-center justify-center px-4 py-10">
      <LoginForm invite={invite?.slice(0, 80)} formToken={issueFormToken()} canReset={mailConfigured()} startReset={!!forgot} deleted={!!deleted} />
    </main>
  );
}
