import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function PUT(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { notificationIds } = await req.json(); // array of IDs
  let conn;
  try {
    conn = await getConnection();
    if (notificationIds && notificationIds.length) {
      // Use a PL/SQL block for dynamic IN list – simpler: update all if empty
      const placeholders = notificationIds.map(() => "?").join(",");
      await conn.execute(
        `UPDATE NOTIFICATIONS SET is_read = 'Y'
         WHERE user_id = :userIdVal AND notif_id IN (${placeholders})`,
        [user.USER_ID, ...notificationIds],
      );
    } else {
      // mark all as read
      await conn.execute(
        `UPDATE NOTIFICATIONS SET is_read = 'Y' WHERE user_id = :userIdVal`,
        [user.USER_ID],
      );
    }
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
