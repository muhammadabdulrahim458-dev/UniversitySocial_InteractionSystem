import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user || user.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let conn;
  try {
    conn = await getConnection();

    // Posts
    const postsRes = await conn.execute(
      `SELECT p.post_id, p.content, p.post_type, p.created_at, u.full_name AS author_name
       FROM POSTS p
       JOIN USERS u ON p.author_id = u.user_id
       WHERE p.is_deleted = 'Y'
       ORDER BY p.created_at DESC`,
    );
    const posts = [];
    for (const row of postsRes.rows) {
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
        AUTHOR_NAME: row.AUTHOR_NAME,
      });
    }

    // Comments
    const commentsRes = await conn.execute(
      `SELECT c.comment_id, c.content, c.created_at, u.full_name AS author_name, c.post_id
       FROM COMMENTS c
       JOIN USERS u ON c.user_id = u.user_id
       WHERE c.is_deleted = 'Y'
       ORDER BY c.created_at DESC`,
    );
    const comments = [];
    for (const row of commentsRes.rows) {
      let content = "";
      if (row.CONTENT) {
        if (typeof row.CONTENT === "string") content = row.CONTENT;
        else if (row.CONTENT.getData) content = await row.CONTENT.getData();
        else content = row.CONTENT.toString();
      }
      comments.push({
        COMMENT_ID: row.COMMENT_ID,
        CONTENT: content,
        CREATED_AT: row.CREATED_AT,
        AUTHOR_NAME: row.AUTHOR_NAME,
        POST_ID: row.POST_ID,
      });
    }

    return NextResponse.json({ posts, comments });
  } finally {
    if (conn) await conn.close();
  }
}
