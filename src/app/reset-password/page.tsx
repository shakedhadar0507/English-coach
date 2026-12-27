import type { Metadata } from "next";
import { ResetForm } from "./reset-form";

// The address holds a one-time token: keep it out of search engines and of the Referer header.
export const metadata: Metadata = { title: "Reset password", referrer: "no-referrer", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return (
    <main className="min-h-dvh flex items-center justify-center px-4 py-10">
      <ResetForm token={typeof token === "string" ? token.slice(0, 100) : ""} />
    </main>
  );
}
