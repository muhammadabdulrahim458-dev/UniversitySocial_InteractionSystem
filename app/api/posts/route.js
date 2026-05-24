import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";

// ========== POST: Create a new post ==========
export async function POST(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content, postType, mediaUrl } = await req.json();

  if (!content || !postType) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `INSERT INTO POSTS (author_id, content, post_type)
       VALUES (:userId, :content, :type)
       RETURNING post_id INTO :postId`,
      {
        userId: user.USER_ID,
        content,
        type: postType,
        postId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    const postId = result.outBinds.postId[0];

    if (mediaUrl) {
      // Determine media type from URL extension
      let mediaType = "image";
      if (mediaUrl.includes(".pdf")) mediaType = "pdf";
      else if (mediaUrl.includes(".mp4")) mediaType = "video";
      await conn.execute(
        `INSERT INTO POST_MEDIA (post_id, media_url, media_type)
         VALUES (:postId, :url, :type)`,
        [postId, mediaUrl, mediaType],
      );
    }
    await conn.commit();
    return NextResponse.json({ postId, success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}

// get route
export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor");
  const limit = 20;

  let conn;
  try {
    conn = await getConnection();

    let sql = `
      SELECT p.post_id, p.content, p.post_type, p.created_at, p.like_count, p.comment_count,
             u.user_id, u.full_name, u.profile_pic_url,
             CASE WHEN l.like_id IS NOT NULL THEN 1 ELSE 0 END AS user_liked
      FROM POSTS p
      JOIN USERS u ON p.author_id = u.user_id
      LEFT JOIN LIKES l ON l.post_id = p.post_id AND l.user_id = :userId
      WHERE p.is_deleted = 'N'
        AND u.is_active = 'Y'
        AND NOT EXISTS (
          SELECT 1 FROM BLOCKED_USERS b
          WHERE (b.blocker_id = :userId AND b.blocked_id = u.user_id)
             OR (b.blocker_id = u.user_id AND b.blocked_id = :userId)
        )
        AND NOT EXISTS (
          SELECT 1 FROM MUTED_USERS m
          WHERE m.muter_id = :userId AND m.muted_id = u.user_id
        )
        AND (
          EXISTS (SELECT 1 FROM FOLLOWS f WHERE f.follower_id = :userId AND f.followee_id = u.user_id AND f.status = 'ACCEPTED')
          OR EXISTS (SELECT 1 FROM USER_PRIVACY_SETTINGS ups WHERE ups.user_id = u.user_id AND ups.profile_visibility = 'PUBLIC')
        )
    `;
    const binds = { userId: user.USER_ID };
    if (cursor) {
      sql += ` AND p.post_id < :cursor`;
      binds.cursor = parseInt(cursor, 10);
    }
    sql += ` ORDER BY p.created_at DESC FETCH FIRST :limit ROWS ONLY`;
    binds.limit = limit;

    const result = await conn.execute(sql, binds);
    const rows = result.rows || [];

    // Fetch media for each post
    const posts = [];
    for (const row of rows) {
      // Get media
      const mediaResult = await conn.execute(
        `SELECT media_url, media_type FROM POST_MEDIA WHERE post_id = :postId ORDER BY sort_order`,
        [row.POST_ID],
      );
      const media = (mediaResult.rows || []).map((m) => ({
        url: m.MEDIA_URL,
        type: m.MEDIA_TYPE,
      }));

      // Convert content CLOB
      let content = "";
      if (row.CONTENT) {
        if (typeof row.CONTENT === "string") content = row.CONTENT;
        else if (row.CONTENT.getData) content = await row.CONTENT.getData();
        else content = row.CONTENT.toString();
      }

      posts.push({
        POST_ID: row.POST_ID,
        CONTENT: content,
        POST_TYPE: row.POST_TYPE,
        CREATED_AT: row.CREATED_AT,
        LIKE_COUNT: row.LIKE_COUNT,
        COMMENT_COUNT: row.COMMENT_COUNT,
        AUTHOR_ID: row.USER_ID,
        FULL_NAME: row.FULL_NAME,
        PROFILE_PIC_URL: row.PROFILE_PIC_URL,
        user_liked: row.USER_LIKED === 1,
        MEDIA: media,
      });
    }

    const nextCursor =
      posts.length === limit ? posts[posts.length - 1].POST_ID : null;
    return NextResponse.json({ posts, nextCursor });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch feed" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}