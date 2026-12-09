import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { loginAction } from "@/server/auth/actions";
import { getSession } from "@/server/auth/next";
import { hasUser } from "@/server/auth/service";

// Reads the database on every request: never prerendered at build time.
export const dynamic = "force-dynamic";

const MESSAGES: Record<string, string> = {
  invalid: "Nom d'utilisateur ou mot de passe incorrect.",
  rate_limited: "Trop de tentatives échouées. Réessayez dans quelques minutes.",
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
      <h1>Connexion</h1>
      {error && MESSAGES[error] ? <p role="alert">{MESSAGES[error]}</p> : null}
      <form action={loginAction}>
        <p>
          <label>
            Nom d&apos;utilisateur
            <input name="username" type="text" autoComplete="username" maxLength={64} required />
          </label>
        </p>
        <p>
          <label>
            Mot de passe
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              maxLength={256}
              required
            />
          </label>
        </p>
        <button type="submit">Se connecter</button>
      </form>
    </>
  );
}
