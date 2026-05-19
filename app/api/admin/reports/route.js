import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user || user.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT r.*, u.email AS reporter_email,
              CASE WHEN r.post_id IS NOT NULL THEN (SELECT content FROM POSTS WHERE post_id = r.post_id) ELSE NULL END AS post_content,
              CASE WHEN r.comment_id IS NOT NULL THEN (SELECT content FROM COMMENTS WHERE comment_id = r.comment_id) ELSE NULL END AS comment_content
       FROM REPORTS r
       JOIN USERS u ON r.reporter_id = u.user_id
       WHERE r.status = 'PENDING'
       ORDER BY r.created_at`,
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}
