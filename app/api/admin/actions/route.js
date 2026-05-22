import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";

export async function POST(req) {
  const admin = await getUserFromRequest(req);
  if (!admin || admin.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { targetType, targetId, action, reason, expiryDays } = await req.json();
  // targetType: 'POST', 'COMMENT', 'USER'
  // action: 'HIDE', 'WARN', 'MUTE', 'SUSPEND', 'BAN'

  let conn;
  try {
    conn = await getConnection();

    // Log the action
    const expiryDate = expiryDays
      ? `SYSTIMESTAMP + INTERVAL '${expiryDays}' DAY`
      : null;
    await conn.execute(
      `INSERT INTO ADMIN_ACTIONS (admin_id, target_type, target_id, action_taken, reason, expiry_date)
       VALUES (:adminIdVal, :targetTypeVal, :targetIdVal, :actionVal, :reasonVal, ${expiryDate ? expiryDate : "NULL"})`,
      {
        adminIdVal: admin.USER_ID,
        targetTypeVal: targetType,
        targetIdVal: targetId,
        actionVal: action,
        reasonVal: reason || null,
      },
    );

    // Apply the action on the target
    if (targetType === "POST") {
      if (action === "HIDE") {
        await conn.execute(
          `UPDATE POSTS SET is_deleted = 'Y' WHERE post_id = :id`,
          [targetId],
        );
      }
    } else if (targetType === "COMMENT") {
      if (action === "HIDE") {
        await conn.execute(
          `UPDATE COMMENTS SET is_deleted = 'Y' WHERE comment_id = :id`,
          [targetId],
        );
      }
    } else if (targetType === "USER") {
      if (action === "WARN") {
        // Insert a notification for the user
        await conn.execute(
          `INSERT INTO NOTIFICATIONS (user_id, actor_id, type, reference_id)
           VALUES (:uid, :adminId, 'warning', NULL)`,
          [targetId, admin.USER_ID],
        );
      } else if (action === "MUTE") {
        // Set expiry in USERS? Add a muted_until column if needed – here we just log.
      } else if (action === "SUSPEND") {
        await conn.execute(
          `UPDATE USERS SET is_active = 'N' WHERE user_id = :id`,
          [targetId],
        );
      } else if (action === "BAN") {
        await conn.execute(
          `UPDATE USERS SET is_active = 'N', role = 'banned' WHERE user_id = :id`,
          [targetId],
        );
      }
    }

    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
