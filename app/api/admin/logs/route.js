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
    const result = await conn.execute(
      `SELECT a.action_id, a.admin_id, u.full_name AS admin_name,
              a.target_type, a.target_id, a.action_taken, a.reason, a.created_at
       FROM ADMIN_ACTIONS a
       JOIN USERS u ON a.admin_id = u.user_id
       ORDER BY a.created_at DESC
       FETCH FIRST 50 ROWS ONLY`,
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}
