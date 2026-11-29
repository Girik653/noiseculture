import { google } from "googleapis";

export interface CreatorApplicationPayload {
  name: string;
  email: string;
  whatsapp: string;
  city: string;
  languages: string;
  platform: string;
  handle: string;
  niche: string;
  audience: string;
  wants: string[];
  goals: string;
  consent: boolean;
}

const DEFAULT_SHEET_ID = "10oBkoGgy9yNubVFEorVqI6d42GIu56lOC13g0AZR2pk";
const DEFAULT_TAB_NAME = "Applications";

/**
 * Parses Service Account credentials from environment variables.
 * Supports:
 *  1. GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_PRIVATE_KEY
 *  2. GOOGLE_SERVICE_ACCOUNT_KEY (full JSON string or base64 encoded JSON)
 */
function getGoogleAuth() {
  const clientEmail =
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
    process.env.GOOGLE_CLIENT_EMAIL;

  let privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (clientEmail && privateKey) {
    return new google.auth.JWT({
      email: clientEmail,
      key: privateKey.replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
  }

  const jsonKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  if (jsonKey) {
    try {
      let parsed = JSON.parse(jsonKey);
      if (typeof parsed === "string") {
        parsed = JSON.parse(parsed);
      }
      return new google.auth.JWT({
        email: parsed.client_email,
        key: parsed.private_key?.replace(/\\n/g, "\n"),
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      });
    } catch {
      // Try base64 decoding
      try {
        const decoded = Buffer.from(jsonKey, "base64").toString("utf8");
        const parsed = JSON.parse(decoded);
        return new google.auth.JWT({
          email: parsed.client_email,
          key: parsed.private_key?.replace(/\\n/g, "\n"),
          scopes: ["https://www.googleapis.com/auth/spreadsheets"],
        });
      } catch (err) {
        console.error("Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY environment variable:", err);
      }
    }
  }

  return null;
}

/**
 * Appends a creator submission as a row in Google Sheets (Columns A to R).
 *
 * Column mapping (A to R):
 * A: Timestamp
 * B: Status ("New")
 * C: Internal Notes / Empty
 * D: Reply-due Target (+48 hours)
 * E: Full Name
 * F: Email
 * G: WhatsApp Number
 * H: City
 * I: Content Language(s)
 * J: Primary Platform
 * K: Primary Social Handle or Link
 * L: Content Niche
 * M: Total Combined Audience
 * N: What would you like from us (comma-separated)
 * O: Goals for next 12 months
 * P: Consent ("Yes" / "No")
 * Q: Empty
 * R: Empty
 */
export async function appendCreatorApplicationToSheet(
  payload: CreatorApplicationPayload
): Promise<{ success: boolean; reason?: string }> {
  const auth = getGoogleAuth();

  if (!auth) {
    console.warn(
      "[Google Sheets API] Credentials not configured. Please set GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_PRIVATE_KEY (or GOOGLE_SERVICE_ACCOUNT_KEY) in your environment variables."
    );
    return { success: false, reason: "CREDENTIALS_NOT_SET" };
  }

  const sheetId = process.env.GOOGLE_SHEET_ID || DEFAULT_SHEET_ID;
  const tabName = process.env.GOOGLE_SHEET_TAB || DEFAULT_TAB_NAME;

  const now = new Date();
  const due = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  // Format timestamps nicely (ISO string format compatible with Google Sheets date parser)
  const formattedNow = now.toISOString();
  const formattedDue = due.toISOString();

  const rowValues = [
    formattedNow, // Col A: Timestamp
    "New", // Col B: Status
    "", // Col C: Empty
    formattedDue, // Col D: Due (48 hours after receipt)
    payload.name, // Col E: Name
    payload.email, // Col F: Email
    payload.whatsapp, // Col G: WhatsApp
    payload.city, // Col H: City
    payload.languages, // Col I: Content Language(s)
    payload.platform, // Col J: Primary Platform
    payload.handle, // Col K: Primary Social Handle or Link
    payload.niche, // Col L: Content Niche
    payload.audience, // Col M: Total Combined Audience
    (payload.wants || []).join(", "), // Col N: What would you like from us
    payload.goals, // Col O: Goals for the next 12 months
    payload.consent ? "Yes" : "No", // Col P: Consent
    "", // Col Q: Empty
    "", // Col R: Empty
  ];

  try {
    const sheets = google.sheets({ version: "v4", auth });

    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: `${tabName}!A:R`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [rowValues],
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error(
      "[Google Sheets API Error] Failed to append row. Ensure the Google Sheet is shared as 'Editor' with the service account email:",
      err?.message || err
    );
    return { success: false, reason: err?.message || "SHEETS_API_ERROR" };
  }
}
