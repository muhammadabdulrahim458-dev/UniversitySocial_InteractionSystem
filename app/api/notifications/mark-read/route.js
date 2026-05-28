import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function PUT(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { notificationIds } = await req.json();
  let conn;
  try {
    conn = await getConnection();
    if (notificationIds && notificationIds.length) {
      for (const notifId of notificationIds) {
        await conn.execute(
          `UPDATE NOTIFICATIONS SET is_read = 'Y' WHERE user_id = :userIdVal AND notif_id = :notifIdVal`,
          { userIdVal: user.USER_ID, notifIdVal: notifId },
        );
      }
    } else {
      await conn.execute(
        `UPDATE NOTIFICATIONS SET is_read = 'Y' WHERE user_id = :userIdVal`,
        { userIdVal: user.USER_ID },
      );
    }
    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to mark as read" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
