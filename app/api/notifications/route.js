import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "20", 10);
  const offset = parseInt(searchParams.get("offset") || "0", 10);

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT n.notif_id, n.type, n.reference_id, n.is_read, n.created_at,
              u.full_name AS actor_name, u.profile_pic_url AS actor_pic
       FROM NOTIFICATIONS n
       JOIN USERS u ON n.actor_id = u.user_id
       WHERE n.user_id = :userIdVal
       ORDER BY n.created_at DESC
       OFFSET :offsetVal ROWS FETCH NEXT :limitVal ROWS ONLY`,
      {
        userIdVal: user.USER_ID,
        offsetVal: offset,
        limitVal: limit,
      },
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}
