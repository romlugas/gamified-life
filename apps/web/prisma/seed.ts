// Entry point of `npm run db:seed` / `prisma db seed`. The logic lives in src/server/seed.ts.
import { createPrismaClient } from "../src/server/db";
import { seedDatabase } from "../src/server/seed";

async function main() {
  const db = createPrismaClient();
  try {
    const result = await seedDatabase(db);
    console.log(
      result.initialContentWritten
        ? "Seed: default data written."
        : "Seed: nothing to do (already seeded).",
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
