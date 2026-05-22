import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function DELETE(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { commentId: rawCommentId } = await params;
  const commentId = parseInt(rawCommentId, 10);
  if (isNaN(commentId)) {
    return NextResponse.json({ error: "Invalid comment ID" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();
    // Check ownership
    const check = await conn.execute(
      `SELECT user_id FROM COMMENTS WHERE comment_id = :commentIdVal`,
      [commentId],
    );
    if (!check.rows || check.rows.length === 0) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }
    if (check.rows[0].USER_ID !== user.USER_ID) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // ✅ Soft delete – only mark as deleted, keep content intact
    await conn.execute(
      `UPDATE COMMENTS SET is_deleted = 'Y' WHERE comment_id = :commentIdVal`,
      [commentId],
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to delete comment" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
