import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  const admin = await getUserFromRequest(req);
  if (!admin || admin.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { targetType, targetId } = await req.json();

  let conn;
  try {
    conn = await getConnection();
    if (targetType === "POST") {
      await conn.execute(
        `UPDATE POSTS SET is_deleted = 'N' WHERE post_id = :id`,
        [targetId],
      );
      await conn.execute(
        `INSERT INTO ADMIN_ACTIONS (admin_id, target_type, target_id, action_taken, reason)
         VALUES (:adminId, 'POST', :targetId, 'RESTORE', 'Restored from hidden')`,
        [admin.USER_ID, targetId],
      );
    } else if (targetType === "COMMENT") {
      // Get post_id and parent_comment_id to adjust comment_count
      const commentInfo = await conn.execute(
        `SELECT post_id, parent_comment_id FROM COMMENTS WHERE comment_id = :id`,
        [targetId],
      );
      await conn.execute(
        `UPDATE COMMENTS SET is_deleted = 'N' WHERE comment_id = :id`,
        [targetId],
      );
      if (
        commentInfo.rows.length &&
        commentInfo.rows[0].PARENT_COMMENT_ID === null
      ) {
        await conn.execute(
          `UPDATE POSTS SET comment_count = comment_count + 1 WHERE post_id = :pid`,
          [commentInfo.rows[0].POST_ID],
        );
      }
      await conn.execute(
        `INSERT INTO ADMIN_ACTIONS (admin_id, target_type, target_id, action_taken, reason)
         VALUES (:adminId, 'COMMENT', :targetId, 'RESTORE', 'Restored from hidden')`,
        [admin.USER_ID, targetId],
      );
    }
    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Restore failed" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}
