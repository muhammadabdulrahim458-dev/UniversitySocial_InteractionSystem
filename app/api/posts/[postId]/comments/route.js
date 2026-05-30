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

    // Get post author
    const postRes = await conn.execute(
      `SELECT author_id FROM POSTS WHERE post_id = :postIdVal AND is_deleted = 'N'`,
      [postId],
    );
    if (!postRes.rows || postRes.rows.length === 0) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    const authorId = postRes.rows[0].AUTHOR_ID;

    // Check comment permissions
    const privacyRes = await conn.execute(
      `SELECT comment_permission FROM USER_PRIVACY_SETTINGS WHERE user_id = :userIdVal`,
      [authorId],
    );
    const permission = privacyRes.rows[0]?.COMMENT_PERMISSION || "EVERYONE";
    const isFollowerRes = await conn.execute(
      `SELECT 1 FROM FOLLOWS WHERE follower_id = :followerIdVal AND followee_id = :followeeIdVal AND status = 'ACCEPTED'`,
      { followerIdVal: user.USER_ID, followeeIdVal: authorId },
    );
    const isFollower = isFollowerRes.rows && isFollowerRes.rows.length > 0;

    if (user.USER_ID !== authorId) {
      if (permission === "NOBODY") {
        return NextResponse.json(
          { error: "This user has disabled comments" },
          { status: 403 },
        );
      }
      if (permission === "FOLLOWERS" && !isFollower) {
        return NextResponse.json(
          { error: "Only followers can comment on this post" },
          { status: 403 },
        );
      }
    }

    // Mute check
    const muteCheck = await conn.execute(
      `SELECT 1 FROM MUTED_USERS WHERE muted_id = :mutedIdVal AND expires_at > SYSTIMESTAMP`,
      [user.USER_ID],
    );
    if (muteCheck.rows && muteCheck.rows.length > 0) {
      return NextResponse.json(
        { error: "You are muted and cannot comment" },
        { status: 403 },
      );
    }

    // Insert comment
    const result = await conn.execute(
      `INSERT INTO COMMENTS (user_id, post_id, content, parent_comment_id)
       VALUES (:userIdVal, :postIdVal, :contentVal, :parentIdVal)
       RETURNING comment_id INTO :commentIdVal`,
      {
        userIdVal: user.USER_ID,
        postIdVal: postId,
        contentVal: content,
        parentIdVal: parentCommentId || null,
        commentIdVal: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    const commentId = result.outBinds.commentIdVal[0];
    await conn.commit();
    return NextResponse.json({ success: true, commentId });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to post comment" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}