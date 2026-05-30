import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";
import { createNotification } from "@/app/lib/notifications";

export async function GET(req, { params }) {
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
      `SELECT c.comment_id, c.user_id, c.content, c.created_at, c.updated_at, c.parent_comment_id,
              u.full_name, u.profile_pic_url
       FROM COMMENTS c
       JOIN USERS u ON c.user_id = u.user_id
       WHERE c.post_id = :postId AND c.is_deleted = 'N'
       ORDER BY c.created_at ASC`,
      [postId],
    );
    const rows = result.rows || [];
    const comments = rows.map((row) => ({
      COMMENT_ID: row.COMMENT_ID,
      USER_ID: row.USER_ID,
      CONTENT: row.CONTENT,
      CREATED_AT: row.CREATED_AT,
      UPDATED_AT: row.UPDATED_AT,
      PARENT_COMMENT_ID: row.PARENT_COMMENT_ID,
      FULL_NAME: row.FULL_NAME,
      PROFILE_PIC_URL: row.PROFILE_PIC_URL,
    }));
    return NextResponse.json(comments);
  } finally {
    if (conn) await conn.close();
  }
}

export async function POST(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId: rawPostId } = await params;
  const postId = parseInt(rawPostId, 10);
  if (isNaN(postId)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  const { content, parentCommentId } = await req.json();
  if (!content || content.trim() === "") {
    return NextResponse.json(
      { error: "Comment content cannot be empty" },
      { status: 400 },
    );
  }

  let conn;
  try {
    conn = await getConnection();

    // Check if user is muted
    const muteCheck = await conn.execute(
      `SELECT 1 FROM MUTED_USERS WHERE muted_id = :userIdVal AND expires_at > SYSTIMESTAMP`,
      [user.USER_ID],
    );
    if (muteCheck.rows && muteCheck.rows.length > 0) {
      return NextResponse.json(
        { error: "You are muted and cannot create posts" },
        { status: 403 },
      );
    }
    const result = await conn.execute(
      `INSERT INTO COMMENTS (user_id, post_id, content, parent_comment_id)
       VALUES (:userId, :postId, :content, :parentId)
       RETURNING comment_id INTO :commentId`,
      {
        userId: user.USER_ID,
        postId,
        content,
        parentId: parentCommentId || null,
        commentId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    const commentId = result.outBinds.commentId[0];

    // --- Notifications ---
    // 1. Notify post author (if not the commenter)
    const postAuthorResult = await conn.execute(
      `SELECT author_id FROM POSTS WHERE post_id = :postId`,
      [postId],
    );
    if (postAuthorResult.rows?.length) {
      const authorId = postAuthorResult.rows[0].AUTHOR_ID;
      if (authorId !== user.USER_ID) {
        await createNotification(authorId, user.USER_ID, "comment", postId);
      }
    }
    // 2. If it's a reply, notify parent comment author (if different from post author and commenter)
    if (parentCommentId) {
      const parentAuthorResult = await conn.execute(
        `SELECT user_id FROM COMMENTS WHERE comment_id = :parentId`,
        [parentCommentId],
      );
      if (parentAuthorResult.rows?.length) {
        const parentAuthorId = parentAuthorResult.rows[0].USER_ID;
        if (
          parentAuthorId !== user.USER_ID &&
          parentAuthorId !== postAuthorResult.rows[0]?.AUTHOR_ID
        ) {
          await createNotification(
            parentAuthorId,
            user.USER_ID,
            "comment",
            postId,
          );
        }
      }
    }

    await conn.commit();
    return NextResponse.json({ success: true, commentId });
  } finally {
    if (conn) await conn.close();
  }
}
