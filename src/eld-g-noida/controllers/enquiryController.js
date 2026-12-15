/**
 * CONTROLLER — Eldeco Greater Noida enquiry.
 * Receives the HTTP request from the view (enquiry form), asks the model to
 * validate and save the lead, and answers with JSON the view understands:
 *   200 { ok: true, redirect }   → the view sends the user to the thank-you page
 *   422 { ok: false, fieldErrors }
 *   4xx/5xx { ok: false, error }
 */
import { NextResponse } from "next/server";
import { createEnquiry, saveEnquiry, validateEnquiry } from "@/eld-g-noida/models/enquiryModel";
import { thankYouPathFor } from "@/eld-g-noida/config/campaigns";

export async function submitEnquiry(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const enquiry = createEnquiry(body);
  const redirect = thankYouPathFor(enquiry.campaignKey);

  // Honeypot: bots fill hidden fields. Pretend success so they move on.
  if (body?.website) {
    return NextResponse.json({ ok: true, redirect });
  }

  const fieldErrors = validateEnquiry(enquiry);
  if (Object.keys(fieldErrors).length) {
    return NextResponse.json({ ok: false, fieldErrors }, { status: 422 });
  }

  try {
    await saveEnquiry(enquiry);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Could not submit your enquiry." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, redirect });
}
