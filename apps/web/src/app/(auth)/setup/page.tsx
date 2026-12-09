import { notFound } from "next/navigation";
import { getDb } from "@/server/db";
import { setupAction } from "@/server/auth/actions";
import { PASSWORD_MIN_LENGTH } from "@/server/auth/constants";
import { hasUser } from "@/server/auth/service";

// Reads the database on every request: never prerendered at build time.
export const dynamic = "force-dynamic";

const MESSAGES: Record<string, string> = {
  username: "Le nom d'utilisateur est obligatoire (64 caractères au plus).",
  password_short: `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`,
  password_long: "Le mot de passe est trop long (256 caractères au plus).",
  mismatch: "Les deux mots de passe ne sont pas identiques.",
  closed: "Un compte existe déjà.",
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
      <h1>Première configuration</h1>
      <p>Créez le compte unique de Gamified Life.</p>
      {error && MESSAGES[error] ? <p role="alert">{MESSAGES[error]}</p> : null}
      <form action={setupAction}>
        <p>
          <label>
            Nom d&apos;utilisateur
            <input name="username" type="text" autoComplete="username" maxLength={64} required />
          </label>
        </p>
        <p>
          <label>
            Mot de passe ({PASSWORD_MIN_LENGTH} caractères minimum)
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={PASSWORD_MIN_LENGTH}
              maxLength={256}
              required
            />
          </label>
        </p>
        <p>
          <label>
            Confirmation du mot de passe
            <input
              name="confirmation"
              type="password"
              autoComplete="new-password"
              minLength={PASSWORD_MIN_LENGTH}
              maxLength={256}
              required
            />
          </label>
        </p>
        <button type="submit">Créer le compte</button>
      </form>
    </>
  );
}
