import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const admin = await getUserFromRequest(req);
  if (!admin || admin.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT a.appeal_id, a.user_id, u.full_name AS user_name, u.email,
              a.target_report_id, a.appeal_text, a.created_at,
              r.reason AS report_reason, r.post_id, r.comment_id,
              TO_CHAR(p.content) AS post_content,
              TO_CHAR(c.content) AS comment_content
       FROM APPEALS a
       JOIN USERS u ON a.user_id = u.user_id
       JOIN REPORTS r ON a.target_report_id = r.report_id
       LEFT JOIN POSTS p ON r.post_id = p.post_id
       LEFT JOIN COMMENTS c ON r.comment_id = c.comment_id
       WHERE a.status = 'PENDING'
       ORDER BY a.created_at ASC`,
    );
    const rows = [];
    for (const row of result.rows) {
      // Convert any remaining CLOB to string (if still an object)
      let postContent = row.POST_CONTENT;
      let commentContent = row.COMMENT_CONTENT;
      if (postContent && typeof postContent.getData === "function") {
        postContent = await postContent.getData();
      }
      if (commentContent && typeof commentContent.getData === "function") {
        commentContent = await commentContent.getData();
      }
      const reportedContent = postContent || commentContent || "";
      rows.push({
        APPEAL_ID: row.APPEAL_ID,
        USER_ID: row.USER_ID,
        USER_NAME: row.USER_NAME,
        EMAIL: row.EMAIL,
        TARGET_REPORT_ID: row.TARGET_REPORT_ID,
        APPEAL_TEXT: row.APPEAL_TEXT,
        CREATED_AT: row.CREATED_AT,
        REPORT_REASON: row.REPORT_REASON,
        POST_ID: row.POST_ID,
        COMMENT_ID: row.COMMENT_ID,
        REPORTED_CONTENT: reportedContent,
      });
    }
    return NextResponse.json(rows);
  } finally {
    if (conn) await conn.close();
  }
}
