import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  const admin = await getUserFromRequest(req);
  if (!admin || admin.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId, action } = await req.json();
  if (!userId || !action) {
    return NextResponse.json(
      { error: "Missing userId or action" },
      { status: 400 },
    );
  }

  let conn;
  try {
    conn = await getConnection();

    if (action === "unban") {
      await conn.execute(
        `UPDATE USERS SET role = 'student', is_active = 'Y' WHERE user_id = :userIdVal`,
        { userIdVal: userId },
      );
      await conn.execute(
        `INSERT INTO ADMIN_ACTIONS (admin_id, target_type, target_id, action_taken, reason)
         VALUES (:adminId, 'USER', :targetId, 'UNBAN', 'Unbanned by admin')`,
        { adminId: admin.USER_ID, targetId: userId },
      );
    } else if (action === "unsuspend") {
      await conn.execute(
        `UPDATE USERS SET is_active = 'Y' WHERE user_id = :userIdVal`,
        { userIdVal: userId },
      );
      await conn.execute(
        `INSERT INTO ADMIN_ACTIONS (admin_id, target_type, target_id, action_taken, reason)
         VALUES (:adminId, 'USER', :targetId, 'UNSUSPEND', 'Unsuspended by admin')`,
        { adminId: admin.USER_ID, targetId: userId },
      );
    } else if (action === "unmute") {
      await conn.execute(
        `DELETE FROM MUTED_USERS WHERE muted_id = :userIdVal AND expires_at > SYSTIMESTAMP`,
        { userIdVal: userId },
      );
      await conn.execute(
        `INSERT INTO ADMIN_ACTIONS (admin_id, target_type, target_id, action_taken, reason)
         VALUES (:adminId, 'USER', :targetId, 'UNMUTE', 'Unmuted by admin')`,
        { adminId: admin.USER_ID, targetId: userId },
      );
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to revert action" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
