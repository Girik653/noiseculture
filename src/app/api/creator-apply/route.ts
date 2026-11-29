import { NextResponse } from "next/server";
import { appendCreatorApplicationToSheet } from "@/lib/googleSheets";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      whatsapp,
      city,
      languages,
      platform,
      handle,
      niche,
      audience,
      wants,
      goals,
      consent,
    } = body;

    // Validate required fields
    if (!name || !email || !whatsapp || !handle) {
      return NextResponse.json(
        { error: "Name, email, WhatsApp number, and primary handle are required." },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        { error: "Consent to the privacy statement is required." },
        { status: 400 }
      );
    }

    const payload = {
      name: String(name).trim(),
      email: String(email).trim(),
      whatsapp: String(whatsapp).trim(),
      city: String(city || "").trim(),
      languages: String(languages || "").trim(),
      platform: String(platform || "Instagram").trim(),
      handle: String(handle).trim(),
      niche: String(niche || "").trim(),
      audience: String(audience || "Under 10K").trim(),
      wants: Array.isArray(wants) ? wants : [],
      goals: String(goals || "").trim(),
      consent: Boolean(consent),
    };

    // 1. Append to Google Sheet using Service Account via Google Sheets API (Columns A to R)
    const sheetResult = await appendCreatorApplicationToSheet(payload);
    if (!sheetResult.success && sheetResult.reason !== "CREDENTIALS_NOT_SET") {
      console.warn("[Google Sheets API] Non-fatal notice:", sheetResult.reason);
    }

    // 2. Forward to Founder Email Bot if APPLICATION_ENDPOINT is configured
    const emailEndpoint = process.env.APPLICATION_ENDPOINT;
    if (emailEndpoint) {
      try {
        await fetch(emailEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            timestamp: new Date().toISOString(),
          }),
        });
      } catch (botErr: any) {
        console.error("Non-fatal: Email bot forwarding error:", botErr?.message || botErr);
      }
    }

    // Server-side audit log without analytics leaking
    console.info(`[Creator Application] Received application for handle: ${payload.handle}`);

    return NextResponse.json({
      success: true,
      message: "Thanks. We have received your application and will be in touch.",
    });
  } catch (error: any) {
    console.error("Creator application submission error:", error);
    return NextResponse.json(
      { error: "Server error processing application." },
      { status: 500 }
    );
  }
}
