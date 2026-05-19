import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";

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

    // Base SQL (without cursor clause)
    let sql = `
      SELECT p.*, u.full_name, u.profile_pic_url
      FROM POSTS p
      JOIN USERS u ON p.author_id = u.user_id
      WHERE p.is_deleted = 'N'
        AND u.is_active = 'Y'
        AND NOT EXISTS (
          SELECT 1 FROM BLOCKED_USERS b WHERE b.blocker_id = :userId AND b.blocked_id = u.user_id
        )
        AND NOT EXISTS (
          SELECT 1 FROM MUTED_USERS m WHERE m.muter_id = :userId AND m.muted_id = u.user_id
        )
        AND (
          EXISTS (
            SELECT 1 FROM FOLLOWS f
            WHERE f.follower_id = :userId AND f.followee_id = u.user_id AND f.status = 'ACCEPTED'
          )
          OR EXISTS (
            SELECT 1 FROM USER_PRIVACY_SETTINGS ups
            WHERE ups.user_id = u.user_id AND ups.profile_visibility = 'PUBLIC'
          )
        )
    `;

    // Bind parameters object
    const binds = {
      userId: user.USER_ID,
    };

    // Add cursor pagination if provided
    if (cursor) {
      sql += ` AND p.post_id < :cursor`;
      binds.cursor = parseInt(cursor);
    }

    // Add ordering and limit
    sql += ` ORDER BY p.created_at DESC FETCH FIRST :limit ROWS ONLY`;
    binds.limit = limit;

    const result = await conn.execute(sql, binds);

    // const posts = result.rows;
    // After fetching result, process rows:
    const posts = result.rows.map((row) => {
      // If content is a LOB object, convert to string
      if (
        row.CONTENT &&
        typeof row.CONTENT === "object" &&
        row.CONTENT.getData
      ) {
        row.CONTENT = row.CONTENT.getData(); // synchronous for small CLOBs
      }
      return row;
    });
    const nextCursor =
      posts.length === limit ? posts[posts.length - 1].POST_ID : null;

    return NextResponse.json({ posts, nextCursor });
  } finally {
    if (conn) await conn.close();
  }
}

export async function POST(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { content, postType, media, hashtags, mentions } = await req.json();

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `INSERT INTO POSTS (author_id, content, post_type)
       VALUES (:author, :content, :type)
       RETURNING post_id INTO :postId`,
      {
        author: user.USER_ID,
        content,
        type: postType,
        postId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    const postId = result.outBinds.postId[0];

    // Insert media (if any)
    if (media && media.length) {
      for (let i = 0; i < media.length; i++) {
        await conn.execute(
          `INSERT INTO POST_MEDIA (post_id, media_url, media_type, sort_order)
           VALUES (:pid, :url, :type, :order)`,
          [postId, media[i].url, media[i].type, i],
        );
      }
    }

    // Insert hashtags (simple: insert each into HASHTAGS if not exists, then link)
    if (hashtags && hashtags.length) {
      for (const tag of hashtags) {
        // Insert or ignore
        await conn.execute(
          `MERGE INTO HASHTAGS h USING (SELECT :tag AS tag FROM DUAL) s
           ON (h.tag = s.tag)
           WHEN NOT MATCHED THEN INSERT (tag) VALUES (s.tag)`,
          [tag],
        );
        await conn.execute(
          `INSERT INTO POST_HASHTAGS (post_id, hashtag_id)
           SELECT :pid, hashtag_id FROM HASHTAGS WHERE tag = :tag`,
          [postId, tag],
        );
      }
    }

    // Insert mentions (notifications handled later)
    if (mentions && mentions.length) {
      for (const mentionedUserId of mentions) {
        await conn.execute(
          `INSERT INTO NOTIFICATIONS (user_id, actor_id, type, reference_id)
           VALUES (:recipient, :actor, 'mention', :postId)`,
          [mentionedUserId, user.USER_ID, postId],
        );
      }
    }

    await conn.commit();
    return NextResponse.json({ postId });
  } finally {
    if (conn) await conn.close();
  }
}
