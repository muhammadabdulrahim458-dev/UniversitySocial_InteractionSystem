import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT u.user_id, u.full_name, u.profile_pic_url,
              (SELECT COUNT(*) FROM FOLLOWS WHERE followee_id = u.user_id AND status = 'ACCEPTED') AS follower_count,
              (SELECT 1 FROM FOLLOWS WHERE follower_id = :currentUserId AND followee_id = u.user_id AND status = 'ACCEPTED') AS is_following
       FROM USERS u
       WHERE u.user_id != :currentUserId
         AND u.is_active = 'Y'
       ORDER BY follower_count DESC
       FETCH FIRST 5 ROWS ONLY`,
      { currentUserId: currentUser.USER_ID },
    );
    const users = result.rows.map((row) => ({
      userId: row.USER_ID,
      fullName: row.FULL_NAME,
      profilePicUrl: row.PROFILE_PIC_URL,
      followerCount: row.FOLLOWER_COUNT,
      isFollowing: row.IS_FOLLOWING === 1,
    }));
    return NextResponse.json(users);
  } finally {
    if (conn) await conn.close();
  }
}
