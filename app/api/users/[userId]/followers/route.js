import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req, { params }) {
  const currentUser = await getUserFromRequest(req);
  // Optional: allow unauthenticated? We'll require auth for privacy
  if (!currentUser)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawTargetId } = await params;
  const targetId = parseInt(rawTargetId, 10);
  if (isNaN(targetId)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "20", 10);
  const offset = parseInt(searchParams.get("offset") || "0", 10);

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT u.user_id, u.full_name, u.profile_pic_url, u.bio,
              (SELECT COUNT(*) FROM FOLLOWS WHERE follower_id = u.user_id) AS followers_count,
              (SELECT COUNT(*) FROM FOLLOWS WHERE followee_id = u.user_id) AS following_count
       FROM FOLLOWS f
       JOIN USERS u ON f.follower_id = u.user_id
       WHERE f.followee_id = :targetIdVal AND f.status = 'ACCEPTED'
       ORDER BY f.created_at DESC
       OFFSET :offsetVal ROWS FETCH NEXT :limitVal ROWS ONLY`,
      {
        targetIdVal: targetId,
        offsetVal: offset,
        limitVal: limit,
      },
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}
