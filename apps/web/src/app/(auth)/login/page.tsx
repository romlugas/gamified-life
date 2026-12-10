import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { loginAction } from "@/server/auth/actions";
import { getSession } from "@/server/auth/next";
import { hasUser } from "@/server/auth/service";
import { t, type MessageKey } from "@/i18n/fr";

// Reads the database on every request: never prerendered at build time.
export const dynamic = "force-dynamic";

const MESSAGES: Record<string, MessageKey> = {
  invalid: "auth.login.error.invalid",
  rate_limited: "auth.login.error.rate_limited",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!(await hasUser(getDb()))) redirect("/setup");
  if (await getSession()) redirect("/");
  const { error } = await searchParams;
  return (
    <>
      <h1 className="auth__title">{t("auth.login.title")}</h1>
      {error && MESSAGES[error] ? (
        <p role="alert" className="form-error">
          {t(MESSAGES[error])}
        </p>
      ) : null}
      <form action={loginAction} className="form">
        <label className="field">
          <span className="field__label">{t("auth.login.username")}</span>
          <input name="username" type="text" autoComplete="username" maxLength={64} required />
        </label>
        <label className="field">
          <span className="field__label">{t("auth.login.password")}</span>
          <input name="password" type="password" autoComplete="current-password" maxLength={256} required />
        </label>
        <button type="submit" className="button button--primary">
          {t("auth.login.submit")}
        </button>
      </form>
      <p className="auth__help">{t("auth.login.forgot")}</p>
    </>
  );
}
