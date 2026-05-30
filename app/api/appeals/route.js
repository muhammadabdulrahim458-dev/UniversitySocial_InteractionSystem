import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { targetReportId, appealText } = await req.json();
  if (!targetReportId || !appealText?.trim()) {
    return NextResponse.json(
      { error: "Missing report ID or appeal text" },
      { status: 400 },
    );
  }

  let conn;
  try {
    conn = await getConnection();
    // Check that the report exists (optional)
    const reportCheck = await conn.execute(
      `SELECT report_id FROM REPORTS WHERE report_id = :ridVal`,
      { ridVal: targetReportId },
    );
    if (!reportCheck.rows?.length) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    // Insert appeal – using safe bind variable names
    await conn.execute(
      `INSERT INTO APPEALS (user_id, target_report_id, appeal_text, status)
       VALUES (:userIdVal, :reportIdVal, :appealTextVal, 'PENDING')`,
      {
        userIdVal: user.USER_ID,
        reportIdVal: targetReportId,
        appealTextVal: appealText,
      },
    );
    await conn.commit();
    return NextResponse.json({ success: true, message: "Appeal submitted" });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to submit appeal" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
