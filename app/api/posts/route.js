import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";

// ========== POST: Create a new post (all types) ==========
export async function POST(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    content,
    postType,
    mediaUrl,
    mediaType: providedMediaType,
    title,
    semester,
    deadline,
    urgent,
    eventDate,
    location,
    pollQuestion,
    options,
    tags,
  } = await req.json();

  if (!postType) {
    return NextResponse.json(
      { error: "Post type is required" },
      { status: 400 },
    );
  }

  let finalContent = content;
  if (postType === "Poll") {
    finalContent = content && content.trim() !== "" ? content : " ";
  }
  if (!finalContent && postType !== "Poll") {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();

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
    // --- END MUTE CHECK ---

    const result = await conn.execute(
      `INSERT INTO POSTS (
        author_id, content, post_type, title, semester, deadline, urgent,
        event_date, location, poll_question
      ) VALUES (
        :userId, :content, :type, :title, :semester, :deadline, :urgent,
        :eventDate, :location, :pollQuestion
      )
      RETURNING post_id INTO :postId`,
      {
        userId: user.USER_ID,
        content: finalContent,
        type: postType,
        title: title || null,
        semester: semester || null,
        deadline: deadline ? new Date(deadline) : null,
        urgent: urgent ? "Y" : "N",
        eventDate: eventDate ? new Date(eventDate) : null,
        location: location || null,
        pollQuestion: pollQuestion || null,
        postId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    const postId = result.outBinds.postId[0];

    if (mediaUrl) {
      let mediaType = providedMediaType;
      if (!mediaType) {
        if (mediaUrl.includes(".pdf")) mediaType = "pdf";
        else if (mediaUrl.includes(".mp4")) mediaType = "video";
        else mediaType = "image";
      }
      await conn.execute(
        `INSERT INTO POST_MEDIA (post_id, media_url, media_type, sort_order)
         VALUES (:postId, :url, :type, 0)`,
        [postId, mediaUrl, mediaType],
      );
    }

    if (tags && tags.length) {
      for (const tag of tags) {
        await conn.execute(
          `MERGE INTO HASHTAGS h USING (SELECT :tag AS t FROM DUAL) s
           ON (h.tag = s.t)
           WHEN NOT MATCHED THEN INSERT (tag) VALUES (s.t)`,
          [tag],
        );
        const hashtagRes = await conn.execute(
          `SELECT hashtag_id FROM HASHTAGS WHERE tag = :tag`,
          [tag],
        );
        if (hashtagRes.rows?.length) {
          await conn.execute(
            `INSERT INTO POST_HASHTAGS (post_id, hashtag_id) VALUES (:pid, :hid)`,
            [postId, hashtagRes.rows[0].HASHTAG_ID],
          );
        }
      }
    }

    if (postType === "Poll" && options && options.length) {
      for (const opt of options) {
        if (opt.trim()) {
          await conn.execute(
            `INSERT INTO POLL_OPTIONS (post_id, option_text) VALUES (:pid, :opt)`,
            [postId, opt.trim()],
          );
        }
      }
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

// ========== GET: Feed with all fields and media ==========
export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor");
  const limit = 20;
  const authorId = searchParams.get("authorId");

  let conn;
  try {
    conn = await getConnection();

    let sql = `
      SELECT p.post_id, p.content, p.post_type, p.created_at, p.like_count, p.comment_count,
             p.title, p.semester AS post_semester, p.deadline, p.urgent, p.event_date, p.location, p.poll_question, p.score, p.solved,
             u.user_id, u.full_name, u.profile_pic_url, u.semester AS user_semester,u.role,
             d.dept_name,
             CASE WHEN l.like_id IS NOT NULL THEN 1 ELSE 0 END AS user_liked
             ,
(SELECT 1 FROM FOLLOWS WHERE follower_id = :userId AND followee_id = u.user_id AND status = 'ACCEPTED') AS is_following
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
        AND (
  u.user_id = :userId
  OR EXISTS (SELECT 1 FROM FOLLOWS f WHERE f.follower_id = :userId AND f.followee_id = u.user_id AND f.status = 'ACCEPTED')
  OR EXISTS (SELECT 1 FROM USER_PRIVACY_SETTINGS ups WHERE ups.user_id = u.user_id AND ups.profile_visibility = 'PUBLIC')
)
    `;
    const binds = { userId: user.USER_ID };

    if (authorId) {
      sql += ` AND p.author_id = :authorId`;
      binds.authorId = parseInt(authorId, 10);
    }

    if (cursor) {
      sql += ` AND p.post_id < :cursor`;
      binds.cursor = parseInt(cursor, 10);
    }
    sql += ` ORDER BY p.created_at DESC FETCH FIRST :limit ROWS ONLY`;
    binds.limit = limit;

    const result = await conn.execute(sql, binds);
    const rows = result.rows || [];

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

      let pollOptions = null;
      let userVotedOptionId = null;
      if (row.POST_TYPE === "Poll") {
        const optsRes = await conn.execute(
          `SELECT po.option_id, po.option_text, po.vote_count,
            (SELECT option_id FROM POLL_VOTES WHERE user_id = :userIdVal AND post_id = :postIdVal) AS user_vote
           FROM POLL_OPTIONS po
           WHERE po.post_id = :postIdVal
           ORDER BY po.option_id`,
          {
            userIdVal: user.USER_ID,
            postIdVal: row.POST_ID,
          },
        );
        pollOptions = (optsRes.rows || []).map((o) => ({
          id: o.OPTION_ID,
          text: o.OPTION_TEXT,
          votes: o.VOTE_COUNT,
        }));
        if (
          optsRes.rows &&
          optsRes.rows.length > 0 &&
          optsRes.rows[0].USER_VOTE
        ) {
          userVotedOptionId = optsRes.rows[0].USER_VOTE;
        }
      }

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
        POST_SEMESTER: row.POST_SEMESTER,
        USER_SEMESTER: row.USER_SEMESTER,
        DEADLINE: row.DEADLINE,
        URGENT: row.URGENT === "Y",
        EVENT_DATE: row.EVENT_DATE,
        LOCATION: row.LOCATION,
        POLL_QUESTION: row.POLL_QUESTION,
        SCORE: row.SCORE,
        SOLVED: row.SOLVED === "Y",
        POLL_OPTIONS: pollOptions,
        USER_VOTED_OPTION_ID: userVotedOptionId,
        DEPT_NAME: row.DEPT_NAME,
        ROLE: row.ROLE,
        IS_FOLLOWING: row.IS_FOLLOWING === 1,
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
