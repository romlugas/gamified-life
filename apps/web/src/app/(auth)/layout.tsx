import type { ReactNode } from "react";
import { SceneImage } from "@/components/avatar/AvatarFigure";
import { t } from "@/i18n/fr";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth">
      <div className="auth-scene" aria-hidden="true">
        <SceneImage scene="hub" />
      </div>
      <div className="auth__card">
        <p className="auth__brand">
          <span aria-hidden="true">◇</span> {t("app.name")}
        </p>
        {children}
      </div>
    </main>
  );
}
