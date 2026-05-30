import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT appeal_id, target_report_id, appeal_text, status, created_at, resolved_at
       FROM APPEALS
       WHERE user_id = :userIdVal
       ORDER BY created_at DESC`,
      { userIdVal: user.USER_ID },
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}
