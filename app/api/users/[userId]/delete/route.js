import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawUserId } = await params;
  const targetUserId = parseInt(rawUserId, 10);
  if (user.USER_ID !== targetUserId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let conn;
  try {
    conn = await getConnection();
    await conn.execute(
      `UPDATE USERS SET is_active = 'N', role = 'deleted', updated_at = SYSTIMESTAMP WHERE user_id = :uidVal`,
      { uidVal: user.USER_ID },
    );
    await conn.commit();
    // Optionally, clear token on frontend
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
