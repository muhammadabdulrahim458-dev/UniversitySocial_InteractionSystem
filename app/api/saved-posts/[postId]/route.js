import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function DELETE(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId: rawPostId } = await params;
  const postId = parseInt(rawPostId, 10);
  if (isNaN(postId)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `DELETE FROM SAVED_POSTS WHERE user_id = :userIdVal AND post_id = :postIdVal`,
      [user.USER_ID, postId],
    );
    await conn.commit();
    if (result.rowsAffected === 0) {
      return NextResponse.json({ error: "Save not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
