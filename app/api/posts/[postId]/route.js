import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function DELETE(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId: rawPostId } = await params;
  const postId = parseInt(rawPostId, 10);
  if (isNaN(postId))
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });

  let conn;
  try {
    conn = await getConnection();
    // Check ownership
    const postCheck = await conn.execute(
      `SELECT author_id FROM POSTS WHERE post_id = :pid`,
      [postId],
    );
    if (!postCheck.rows.length) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (postCheck.rows[0].AUTHOR_ID !== user.USER_ID && user.ROLE !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Soft delete
    await conn.execute(
      `UPDATE POSTS SET is_deleted = 'Y' WHERE post_id = :pid`,
      [postId],
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
