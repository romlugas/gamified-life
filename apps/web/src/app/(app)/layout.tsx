import type { ReactNode } from "react";
import { logoutAction } from "@/server/auth/actions";
import { requireSession } from "@/server/auth/next";

// Every page of this group needs a session. The Frontend Engineer builds the real app shell here
// (M2); keep the requireSession() call. Pages and server actions must still check for themselves,
// because a layout is not re-rendered on client-side navigation.
export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireSession();
  return (
    <>
      <form action={logoutAction}>
        <button type="submit">Se déconnecter</button>
      </form>
      {children}
    </>
  );
}
