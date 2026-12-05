import { NextResponse } from "next/server";

export async function GET() {
  const integrations = {
    google_oauth: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
    google_service_account: Boolean(
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY
    ),
    google_sheets: Boolean(process.env.GOOGLE_SPREADSHEET_ID),
    google_drive: Boolean(
      process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID &&
        process.env.GOOGLE_DRIVE_TEMPLATE_FOLDER_ID
    ),
    session_secret: Boolean(process.env.SESSION_SECRET),
  };

  return NextResponse.json({
    service: "CTUMP – Hệ thống Quản lý Thanh toán Chấm KTTX và TH",
    stage: "STAGE_1_UI_PROTOTYPE",
    status: "ok",
    integrations,
    timestamp: new Date().toISOString(),
  });
}
