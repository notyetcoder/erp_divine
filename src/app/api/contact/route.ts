import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { sendEnquiryEmail } from "@/lib/notify";

export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden "website" field: real people leave it empty, simple bots fill it.
  if (clean(body.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 40);
  const company = clean(body.company, 160);
  const message = clean(body.message, 3000);

  if (!name) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  // Save the enquiry and email it as two independent steps. The visitor sees success if
  // either one worked, so one service being down never loses a lead.
  let saved = false;
  let emailed = false;

  try {
    const supabase = getSupabase();
    const { error } = await supabase.from("contact_submissions").insert({
      name,
      email,
      phone: phone || null,
      company: company || null,
      message: message || null,
    });
    if (error) console.error("Supabase insert failed:", error.message);
    else saved = true;
  } catch (err) {
    console.error("Supabase error:", err);
  }

  try {
    emailed = await sendEnquiryEmail({ name, email, phone, company, message });
  } catch (err) {
    console.error("Enquiry email failed:", err);
  }

  if (saved || emailed) {
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json(
    { error: "We could not send your message just now. Please use the WhatsApp or email buttons below, and we will reply." },
    { status: 500 }
  );
}
