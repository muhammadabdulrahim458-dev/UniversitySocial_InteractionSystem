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
      `SELECT h.tag, COUNT(*) as count
       FROM POST_HASHTAGS ph
       JOIN HASHTAGS h ON ph.hashtag_id = h.hashtag_id
       JOIN POSTS p ON ph.post_id = p.post_id
       WHERE p.created_at > SYSTIMESTAMP - INTERVAL '7' DAY
       GROUP BY h.tag
       ORDER BY count DESC
       FETCH FIRST 5 ROWS ONLY`,
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}
