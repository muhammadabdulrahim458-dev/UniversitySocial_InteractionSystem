import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  const admin = await getUserFromRequest(req);
  if (!admin || admin.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { reportId, targetType, targetId, action, reason, expiryDays } =
    await req.json();

  let conn;
  try {
    conn = await getConnection();

    // Log action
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

    // Update report status if provided
    if (reportId) {
      await conn.execute(
        `UPDATE REPORTS SET status = 'REVIEWED' WHERE report_id = :ridVal`,
        [reportId],
      );
    }

    // Apply action
    if (targetType === "POST") {
      if (action === "HIDE") {
        await conn.execute(
          `UPDATE POSTS SET is_deleted = 'Y' WHERE post_id = :pidVal`,
          [targetId],
        );
      }
    } else if (targetType === "COMMENT") {
      if (action === "HIDE") {
        const commentInfo = await conn.execute(
          `SELECT post_id, parent_comment_id FROM COMMENTS WHERE comment_id = :cidVal`,
          [targetId],
        );
        await conn.execute(
          `UPDATE COMMENTS SET is_deleted = 'Y' WHERE comment_id = :cidVal`,
          [targetId],
        );
        if (
          commentInfo.rows.length &&
          commentInfo.rows[0].PARENT_COMMENT_ID === null
        ) {
          await conn.execute(
            `UPDATE POSTS SET comment_count = comment_count - 1 WHERE post_id = :postIdVal`,
            [commentInfo.rows[0].POST_ID],
          );
        }
      }
    } else if (targetType === "USER") {
      if (action === "WARN") {
        await conn.execute(
          `INSERT INTO NOTIFICATIONS (user_id, actor_id, type, reference_id)
           VALUES (:userIdVal, :actorIdVal, 'warning', :refIdVal)`,
          {
            userIdVal: targetId,
            actorIdVal: admin.USER_ID,
            refIdVal: reportId || null,
          },
        );
      } else if (action === "MUTE") {
        if (!expiryDays || expiryDays <= 0) {
          return NextResponse.json(
            { error: "Valid duration (days) required for mute" },
            { status: 400 },
          );
        }
        await conn.execute(
          `INSERT INTO MUTED_USERS (muted_id, muted_by, reason, expires_at)
     VALUES (:uid, :adminId, :reason, SYSTIMESTAMP + INTERVAL :days DAY)`,
          {
            uid: finalTargetId,
            adminId: admin.USER_ID,
            reason: reason || null,
            days: expiryDays,
          },
        );
      } else if (action === "SUSPEND") {
        await conn.execute(
          `UPDATE USERS SET is_active = 'N' WHERE user_id = :userIdVal`,
          [targetId],
        );
      } else if (action === "BAN") {
        await conn.execute(
          `UPDATE USERS SET is_active = 'N', role = 'banned' WHERE user_id = :userIdVal`,
          [targetId],
        );
      }
    }

    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}
