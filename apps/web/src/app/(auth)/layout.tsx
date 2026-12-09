import type { ReactNode } from "react";

// Plain, unstyled pages (ROM-190). The Frontend Engineer restyles them in the M2 app shell.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <main>{children}</main>;
}
