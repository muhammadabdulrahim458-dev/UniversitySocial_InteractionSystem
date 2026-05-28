import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = parseInt(searchParams.get("offset") || "0");
  const unreadOnly = searchParams.get("unread") === "true";

  let conn;
  try {
    conn = await getConnection();
    let sql = `
      SELECT n.notif_id, n.type, n.reference_id, n.is_read, n.created_at,
             u.user_id, u.full_name, u.profile_pic_url
      FROM NOTIFICATIONS n
      JOIN USERS u ON n.actor_id = u.user_id
      WHERE n.user_id = :userId
    `;
    const binds = { userId: user.USER_ID };
    if (unreadOnly) {
      sql += ` AND n.is_read = 'N'`;
    }
    sql += ` ORDER BY n.created_at DESC OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY`;
    binds.offset = offset;
    binds.limit = limit;

    const result = await conn.execute(sql, binds);
    const notifications = result.rows.map((row) => ({
      notifId: row.NOTIF_ID,
      type: row.TYPE,
      referenceId: row.REFERENCE_ID,
      isRead: row.IS_READ === "Y",
      createdAt: row.CREATED_AT,
      actor: {
        userId: row.USER_ID,
        fullName: row.FULL_NAME,
        profilePicUrl: row.PROFILE_PIC_URL,
      },
    }));

    // Get unread count
    const countRes = await conn.execute(
      `SELECT COUNT(*) AS cnt FROM NOTIFICATIONS WHERE user_id = :userId AND is_read = 'N'`,
      [user.USER_ID],
    );
    const unreadCount = countRes.rows[0].CNT;

    return NextResponse.json({ notifications, unreadCount });
  } finally {
    if (conn) await conn.close();
  }
}
