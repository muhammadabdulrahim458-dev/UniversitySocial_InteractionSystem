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
    // Banned users
    const banned = await conn.execute(
      `SELECT user_id, full_name, email, role, is_active FROM USERS WHERE role = 'banned'`,
    );
    // Suspended users (is_active = 'N' but not banned)
    const suspended = await conn.execute(
      `SELECT user_id, full_name, email, role, is_active FROM USERS WHERE is_active = 'N' AND role != 'banned'`,
    );
    // Muted users (active mutes)
    const muted = await conn.execute(
      `SELECT u.user_id, u.full_name, u.email, m.expires_at
       FROM MUTED_USERS m
       JOIN USERS u ON m.muted_id = u.user_id
       WHERE m.expires_at > SYSTIMESTAMP`,
    );
    return NextResponse.json({
      banned: banned.rows,
      suspended: suspended.rows,
      muted: muted.rows,
    });
  } finally {
    if (conn) await conn.close();
  }
}
