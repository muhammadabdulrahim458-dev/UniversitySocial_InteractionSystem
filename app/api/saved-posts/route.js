import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";

export async function POST(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId } = await req.json();
  if (!postId || isNaN(parseInt(postId, 10))) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();
    // Check if already saved
    const existing = await conn.execute(
      `SELECT save_id FROM SAVED_POSTS WHERE user_id = :userIdVal AND post_id = :postIdVal`,
      [user.USER_ID, postId],
    );
    if (existing.rows && existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Post already saved" },
        { status: 409 },
      );
    }

    const result = await conn.execute(
      `INSERT INTO SAVED_POSTS (user_id, post_id) VALUES (:userIdVal, :postIdVal)
       RETURNING save_id INTO :saveIdVal`,
      {
        userIdVal: user.USER_ID,
        postIdVal: postId,
        saveIdVal: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    await conn.commit();
    return NextResponse.json({
      success: true,
      saveId: result.outBinds.saveIdVal[0],
    });
  } finally {
    if (conn) await conn.close();
  }
}

// get the list of all the saved posts
// app/api/saved-posts/route.js (GET method)


export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let conn;
  try {
    conn = await getConnection();

    // Fetch saved posts with all necessary fields (similar to feed)
    const result = await conn.execute(
      `SELECT p.post_id, p.content, p.post_type, p.created_at, p.like_count, p.comment_count,
              p.title, p.semester AS post_semester, p.deadline, p.urgent, p.event_date, p.location, p.poll_question, p.score, p.solved,
              u.user_id, u.full_name, u.profile_pic_url, u.semester AS user_semester, u.role,
              d.dept_name
       FROM SAVED_POSTS sp
       JOIN POSTS p ON sp.post_id = p.post_id
       JOIN USERS u ON p.author_id = u.user_id
       LEFT JOIN DEPARTMENTS d ON u.dept_id = d.dept_id
       WHERE sp.user_id = :userId
       ORDER BY sp.created_at DESC`,
      [user.USER_ID],
    );

    const savedPosts = [];
    for (const row of result.rows) {
      // Fetch media for each post
      const mediaResult = await conn.execute(
        `SELECT media_url, media_type FROM POST_MEDIA WHERE post_id = :postId ORDER BY sort_order`,
        [row.POST_ID],
      );
      const media = (mediaResult.rows || []).map((m) => ({
        url: m.MEDIA_URL,
        type: m.MEDIA_TYPE,
      }));

      // Convert content CLOB to string
      let content = "";
      if (row.CONTENT) {
        if (typeof row.CONTENT === "string") content = row.CONTENT;
        else if (row.CONTENT.getData) content = await row.CONTENT.getData();
        else content = row.CONTENT.toString();
      }

      savedPosts.push({
        POST_ID: row.POST_ID,
        CONTENT: content,
        POST_TYPE: row.POST_TYPE,
        CREATED_AT: row.CREATED_AT,
        LIKE_COUNT: row.LIKE_COUNT,
        COMMENT_COUNT: row.COMMENT_COUNT,
        FULL_NAME: row.FULL_NAME,
        PROFILE_PIC_URL: row.PROFILE_PIC_URL,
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

    return NextResponse.json(savedPosts);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch saved posts" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}