import { NextResponse } from "next/server";
import { AdminSession, getAdminSession } from "./session";

export async function requireAdminApi(): Promise<
  { session: AdminSession; error: null } | { session: null; error: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session, error: null };
}
