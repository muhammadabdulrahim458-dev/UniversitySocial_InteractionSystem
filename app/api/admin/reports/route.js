import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user || (user.ROLE !== "admin" && user.ROLE !== "dept_head")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let conn;
  try {
    conn = await getConnection();

    // Fetch all pending reports with content and author information
    const result = await conn.execute(
      `SELECT r.report_id, r.reporter_id, r.post_id, r.comment_id, r.reason, r.status, r.created_at,
              u_reporter.full_name AS reporter_name,
              COALESCE(p.author_id, c.user_id) AS author_id,
              COALESCE(u_author.full_name, u_comment_author.full_name) AS author_name,
              p.content AS post_content,
              c.content AS comment_content
       FROM REPORTS r
       LEFT JOIN USERS u_reporter ON r.reporter_id = u_reporter.user_id
       LEFT JOIN POSTS p ON r.post_id = p.post_id
       LEFT JOIN USERS u_author ON p.author_id = u_author.user_id
       LEFT JOIN COMMENTS c ON r.comment_id = c.comment_id
       LEFT JOIN USERS u_comment_author ON c.user_id = u_comment_author.user_id
       WHERE r.status = 'PENDING'
       ORDER BY r.created_at DESC`,
    );

    // Convert CLOB content to string
    const rows = [];
    for (const row of result.rows) {
      let postContent = row.POST_CONTENT;
      let commentContent = row.COMMENT_CONTENT;

      if (postContent && typeof postContent.getData === "function") {
        postContent = await postContent.getData();
      }
      if (commentContent && typeof commentContent.getData === "function") {
        commentContent = await commentContent.getData();
      }

      rows.push({
        REPORT_ID: row.REPORT_ID,
        REPORTER_ID: row.REPORTER_ID,
        POST_ID: row.POST_ID,
        COMMENT_ID: row.COMMENT_ID,
        REASON: row.REASON,
        STATUS: row.STATUS,
        CREATED_AT: row.CREATED_AT,
        REPORTER_NAME: row.REPORTER_NAME,
        AUTHOR_ID: row.AUTHOR_ID,
        AUTHOR_NAME: row.AUTHOR_NAME,
        POST_CONTENT: postContent || "",
        COMMENT_CONTENT: commentContent || "",
      });
    }

    return NextResponse.json(rows);
  } finally {
    if (conn) await conn.close();
  }
}
