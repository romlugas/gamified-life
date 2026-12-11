import { redirect } from "next/navigation";
import { ChoiceView } from "@/components/avatar/ChoiceView";
import { getDb } from "@/server/db";
import { requireSession } from "@/server/auth/next";
import { createContext, getAvatarCharacter, getDashboard } from "@/server/services";

export const dynamic = "force-dynamic";

export default async function CharacterChoicePage() {
  await requireSession();
  const db = getDb();
  // Shown once: with a character already saved, the choice is made in Paramètres.
  if (await getAvatarCharacter(db)) redirect("/");
  const { player } = await getDashboard(createContext(db));
  return <ChoiceView level={player.level} tier={player.rank.tier} rankName={player.rank.name} />;
}
