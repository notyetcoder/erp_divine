import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Called once a day by the Vercel cron job in vercel.json. A small request to the database
 * keeps a free Supabase project from being paused for inactivity. It reads nothing private.
 * Optional: set CRON_SECRET in Vercel and Vercel will send it automatically.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { error } = await getSupabase().from("contact_submissions").select("id", { count: "exact", head: true });
    return NextResponse.json({ ok: !error });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
