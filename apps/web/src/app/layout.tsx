import type { ReactNode } from "react";

export const metadata = { title: "Gamified Life" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
