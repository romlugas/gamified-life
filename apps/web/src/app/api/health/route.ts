import { NextResponse } from "next/server";
import { getDb } from "../../../server/db";
import packageJson from "../../../../package.json";

// Never cached: the Docker healthcheck must see the real database state. No authentication.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getDb().$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", version: packageJson.version });
  } catch {
    // No error detail in the response: the route is public.
    return NextResponse.json({ status: "error" }, { status: 503 });
  }
}
