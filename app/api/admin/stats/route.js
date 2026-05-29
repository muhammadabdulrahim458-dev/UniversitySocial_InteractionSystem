import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user || user.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let conn;
  try {
    conn = await getConnection();
    const stats = {};
    const res1 = await conn.execute(`SELECT COUNT(*) cnt FROM REPORTS`);
    stats.totalReports = res1.rows[0].CNT;
    const res2 = await conn.execute(
      `SELECT COUNT(*) cnt FROM REPORTS WHERE status = 'PENDING'`,
    );
    stats.pendingReports = res2.rows[0].CNT;
    const res3 = await conn.execute(
      `SELECT COUNT(*) cnt FROM USERS WHERE is_active = 'Y'`,
    );
    stats.activeUsers = res3.rows[0].CNT;
    const res4 = await conn.execute(
      `SELECT COUNT(*) cnt FROM USERS WHERE role = 'banned'`,
    );
    stats.bannedUsers = res4.rows[0].CNT;
    const res5 = await conn.execute(`SELECT COUNT(*) cnt FROM ADMIN_ACTIONS`);
    stats.totalActions = res5.rows[0].CNT;
    return NextResponse.json(stats);
  } finally {
    if (conn) await conn.close();
  }
}
