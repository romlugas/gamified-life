import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { AppearanceProvider } from "@/components/avatar/appearance";
import { t } from "@/i18n/fr";
import { getAppearance } from "@/server/appearance";
import "@/styles/fonts.css";
import "@/styles/themes.generated.css";
import "@/styles/globals.css";
import "@/styles/shell.css";
import "@/styles/toast.css";
import "@/styles/screens.css";
import "@/styles/tasks.css";
import "@/styles/m2b.css";
import "@/styles/auth.css";
import "@/styles/avatar.css";

export const metadata: Metadata = { title: t("app.name") };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  // The theme comes from the database: render per request so the first paint has the right theme.
  await connection();
  const { theme, reducedMotion, avatarStyle } = await getAppearance();
  return (
    <html lang="fr" data-theme={theme} data-reduced-motion={reducedMotion} data-avatar-style={avatarStyle}>
      <body>
        <AppearanceProvider theme={theme} reducedMotion={reducedMotion} avatarStyle={avatarStyle}>{children}</AppearanceProvider>
      </body>
    </html>
  );
}
