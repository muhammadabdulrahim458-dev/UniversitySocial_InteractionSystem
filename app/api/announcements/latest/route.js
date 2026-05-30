import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT post_id, title, content, created_at, urgent
       FROM POSTS
       WHERE post_type = 'Announcement'
         AND is_deleted = 'N'
       ORDER BY created_at DESC
       FETCH FIRST 3 ROWS ONLY`,
    );
    const announcements = [];
    for (const row of result.rows) {
      // Convert CLOB to string
      let content = "";
      if (row.CONTENT) {
        if (typeof row.CONTENT === "string") content = row.CONTENT;
        else if (row.CONTENT.getData) content = await row.CONTENT.getData();
        else content = row.CONTENT.toString();
      }
      announcements.push({
        id: row.POST_ID,
        title: row.TITLE,
        content: content.substring(0, 80) + (content.length > 80 ? "…" : ""),
        urgent: row.URGENT === "Y",
      });
    }
    return NextResponse.json(announcements);
  } finally {
    if (conn) await conn.close();
  }
}
