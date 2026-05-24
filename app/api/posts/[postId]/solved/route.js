import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req, { params }) {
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
    // Verify the user is the author
    const post = await conn.execute(
      `SELECT author_id FROM POSTS WHERE post_id = :postIdVal`,
      [postId],
    );
    if (!post.rows || post.rows.length === 0) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    if (post.rows[0].AUTHOR_ID !== user.USER_ID) {
      return NextResponse.json(
        { error: "Only the author can mark solved" },
        { status: 403 },
      );
    }

    await conn.execute(
      `UPDATE POSTS SET solved = 'Y' WHERE post_id = :postIdVal`,
      [postId],
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}
