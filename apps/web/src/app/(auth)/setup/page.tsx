import { notFound } from "next/navigation";
import { getDb } from "@/server/db";
import { setupAction } from "@/server/auth/actions";
import { PASSWORD_MIN_LENGTH } from "@/server/auth/constants";
import { hasUser } from "@/server/auth/service";
import { t, type MessageKey } from "@/i18n/fr";

// Reads the database on every request: never prerendered at build time.
export const dynamic = "force-dynamic";

const MESSAGES: Record<string, MessageKey> = {
  username: "auth.setup.error.username",
  password_short: "auth.setup.error.password_short",
  password_long: "auth.setup.error.password_long",
  mismatch: "auth.setup.error.mismatch",
  closed: "auth.setup.error.closed",
};

export default async function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  // 404 once the account exists (ADR 0001 D5).
  if (await hasUser(getDb())) notFound();
  const { error } = await searchParams;
  return (
    <>
      <h1 className="auth__title">{t("auth.setup.title")}</h1>
      <p className="auth__intro">{t("auth.setup.intro")}</p>
      {error && MESSAGES[error] ? (
        <p role="alert" className="form-error">
          {t(MESSAGES[error], { min: PASSWORD_MIN_LENGTH })}
        </p>
      ) : null}
      <form action={setupAction} className="form">
        <label className="field">
          <span className="field__label">{t("auth.setup.username")}</span>
          <input name="username" type="text" autoComplete="username" maxLength={64} required />
        </label>
        <label className="field">
          <span className="field__label">{t("auth.setup.password")}</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={256}
            aria-describedby="password-hint"
            required
          />
          <span id="password-hint" className="field__hint">
            {t("auth.setup.passwordHint", { min: PASSWORD_MIN_LENGTH })}
          </span>
        </label>
        <label className="field">
          <span className="field__label">{t("auth.setup.confirmation")}</span>
          <input
            name="confirmation"
            type="password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={256}
            required
          />
        </label>
        <button type="submit" className="button button--primary">
          {t("auth.setup.submit")}
        </button>
      </form>
    </>
  );
}
