import type { ReactNode } from "react";
import { Toaster } from "@/components/Toaster";
import { requireSession } from "@/server/auth/next";

// The one-time avatar choice (ADR 0003 D5) lives outside the (app) group: that layout redirects
// here until a character is saved, so this page must not use it. It still needs a session.
export default async function ChoiceLayout({ children }: { children: ReactNode }) {
  await requireSession();
  return (
    <>
      <main id="main" className="choice-page" tabIndex={-1}>{children}</main>
      <Toaster />
    </>
  );
}
