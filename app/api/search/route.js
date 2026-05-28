import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const postType = searchParams.get("postType");
  const author = searchParams.get("author");
  const fromDate = searchParams.get("fromDate");
  const toDate = searchParams.get("toDate");
  const department = searchParams.get("department");
  const hashtag = searchParams.get("hashtag");

  if (!q && !author && !hashtag && !department) {
    return NextResponse.json([]);
  }

  let conn;
  try {
    conn = await getConnection();

    // Save search history (if query exists)
    if (q) {
      await conn.execute(
        `INSERT INTO SEARCH_HISTORY (user_id, query_text, filters)
         VALUES (:userIdVal, :queryVal, :filtersVal)`,
        {
          userIdVal: user.USER_ID,
          queryVal: q,
          filtersVal: JSON.stringify({
            postType,
            author,
            fromDate,
            toDate,
            department,
            hashtag,
          }),
        },
      );
      await conn.commit();
    }

    // Build query with INSTR (fast, case‑insensitive)
    let sql = `
      SELECT p.post_id, p.content, p.post_type, p.created_at, p.like_count, p.comment_count,
             p.title, p.semester AS post_semester, p.deadline, p.urgent, p.event_date, p.location, p.poll_question, p.score, p.solved,
             u.user_id, u.full_name, u.profile_pic_url, u.semester AS user_semester, u.role,
             d.dept_name,
             CASE WHEN l.like_id IS NOT NULL THEN 1 ELSE 0 END AS user_liked
      FROM POSTS p
      JOIN USERS u ON p.author_id = u.user_id
      LEFT JOIN DEPARTMENTS d ON u.dept_id = d.dept_id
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
    `;
    const binds = { userId: user.USER_ID };

    // Search conditions (case‑insensitive using UPPER)
    if (q) {
      sql += ` AND (
    INSTR(UPPER(p.content), UPPER(:queryVal)) > 0
    OR INSTR(UPPER(p.title), UPPER(:queryVal)) > 0
    OR INSTR(UPPER(p.poll_question), UPPER(:queryVal)) > 0
  )`;
      binds.queryVal = q;
    }
    if (postType) {
      sql += ` AND p.post_type = :postTypeVal`;
      binds.postTypeVal = postType;
    }
    if (author) {
      sql += ` AND INSTR(UPPER(u.full_name), UPPER(:authorVal)) > 0`;
      binds.authorVal = author;
    }
    if (fromDate) {
      sql += ` AND p.created_at >= TO_TIMESTAMP(:fromDateVal, 'YYYY-MM-DD')`;
      binds.fromDateVal = fromDate;
    }
    if (toDate) {
      sql += ` AND p.created_at <= TO_TIMESTAMP(:toDateVal, 'YYYY-MM-DD') + INTERVAL '1' DAY`;
      binds.toDateVal = toDate;
    }
    if (department) {
      sql += ` AND INSTR(UPPER(d.dept_name), UPPER(:deptNameVal)) > 0`;
      binds.deptNameVal = department;
    }
    if (hashtag) {
      sql += ` AND EXISTS (
        SELECT 1 FROM POST_HASHTAGS ph
        JOIN HASHTAGS h ON ph.hashtag_id = h.hashtag_id
        WHERE ph.post_id = p.post_id AND INSTR(UPPER(h.tag), UPPER(:hashtagVal)) > 0
      )`;
      binds.hashtagVal = hashtag;
    }

    // Exclude private posts from non‑followed users
    sql += ` AND NOT EXISTS (
      SELECT 1 FROM USER_PRIVACY_SETTINGS ups
      WHERE ups.user_id = u.user_id AND ups.profile_visibility = 'PRIVATE'
        AND NOT EXISTS (
          SELECT 1 FROM FOLLOWS f
          WHERE f.follower_id = :currentUserId AND f.followee_id = u.user_id AND f.status = 'ACCEPTED'
        )
    )`;
    binds.currentUserId = user.USER_ID;

    sql += ` ORDER BY p.created_at DESC FETCH FIRST 50 ROWS ONLY`;

    const result = await conn.execute(sql, binds);
    const rows = result.rows || [];

    // Convert CLOB to string and fetch media for each post
    const posts = [];
    for (const row of rows) {
      const mediaResult = await conn.execute(
        `SELECT media_url, media_type FROM POST_MEDIA WHERE post_id = :postId ORDER BY sort_order`,
        [row.POST_ID],
      );
      const media = (mediaResult.rows || []).map((m) => ({
        url: m.MEDIA_URL,
        type: m.MEDIA_TYPE,
      }));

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
        TITLE: row.TITLE,
        DEADLINE: row.DEADLINE,
        URGENT: row.URGENT === "Y",
        EVENT_DATE: row.EVENT_DATE,
        LOCATION: row.LOCATION,
        POLL_QUESTION: row.POLL_QUESTION,
        SCORE: row.SCORE,
        SOLVED: row.SOLVED === "Y",
        USER_SEMESTER: row.USER_SEMESTER,
        ROLE: row.ROLE,
        DEPT_NAME: row.DEPT_NAME,
      });
    }

    return NextResponse.json(posts);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}
