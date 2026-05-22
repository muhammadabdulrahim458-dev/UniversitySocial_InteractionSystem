import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from 'oracledb';

export async function GET(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId: rawPostId } = await params;
  const postId = parseInt(rawPostId, 10);
  if (isNaN(postId)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();
    // Get top-level comments (parent_comment_id IS NULL) with user info
    const result = await conn.execute(
      `SELECT c.comment_id, c.user_id, u.full_name, u.profile_pic_url,
              c.content, c.created_at, c.updated_at,
              (SELECT COUNT(*) FROM COMMENTS WHERE parent_comment_id = c.comment_id) AS reply_count
       FROM COMMENTS c
       JOIN USERS u ON c.user_id = u.user_id
       WHERE c.post_id = :postIdVal AND c.parent_comment_id IS NULL AND c.is_deleted = 'N'
       ORDER BY c.created_at DESC
       FETCH FIRST 50 ROWS ONLY`,
      { postIdVal: postId }
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}

export async function POST(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId: rawPostId } = await params;
  const postId = parseInt(rawPostId, 10);
  if (isNaN(postId)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  const { content, parentCommentId } = await req.json();
  if (!content || content.trim() === "") {
    return NextResponse.json({ error: "Comment content cannot be empty" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `INSERT INTO COMMENTS (user_id, post_id, parent_comment_id, content)
       VALUES (:userIdVal, :postIdVal, :parentVal, :contentVal)
       RETURNING comment_id INTO :commentIdVal`,
      {
        userIdVal: user.USER_ID,
        postIdVal: postId,
        parentVal: parentCommentId || null,
        contentVal: content,
        commentIdVal: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      }
    );
    const commentId = result.outBinds.commentIdVal[0];
    await conn.commit();

    // Notify post author (unless it's the same user)
    // if (user.USER_ID !== commentAuthor) { ... } // For brevity, you can add notification logic later

    

    return NextResponse.json({ success: true, commentId });
  } finally {
    if (conn) await conn.close();
  }
}