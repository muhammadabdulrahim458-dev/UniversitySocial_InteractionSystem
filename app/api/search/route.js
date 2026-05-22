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

  if (!q) {
    return NextResponse.json(
      { error: "Missing search query" },
      { status: 400 },
    );
  }

  let conn;
  try {
    conn = await getConnection();

    // Save to search history – use safe bind names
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

    // Build dynamic query
    let sql = `
      SELECT p.*, u.full_name, u.profile_pic_url
      FROM POSTS p
      JOIN USERS u ON p.author_id = u.user_id
      WHERE p.is_deleted = 'N'
        AND CONTAINS(p.content, :queryVal) > 0
    `;
    const binds = { queryVal: q };

    if (postType) {
      sql += ` AND p.post_type = :postTypeVal`;
      binds.postTypeVal = postType;
    }
    if (author) {
      sql += ` AND u.full_name LIKE '%' || :authorVal || '%'`;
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
      sql += ` AND u.dept_id = :deptVal`;
      binds.deptVal = department;
    }
    if (hashtag) {
      sql += ` AND EXISTS (
        SELECT 1 FROM POST_HASHTAGS ph
        JOIN HASHTAGS h ON ph.hashtag_id = h.hashtag_id
        WHERE ph.post_id = p.post_id AND h.tag = :hashtagVal
      )`;
      binds.hashtagVal = hashtag;
    }

    // Exclude private posts from non-followed users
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
    return NextResponse.json(result.rows);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}
