import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req, { params }) {
  const currentUser = await getUserFromRequest(req);
  const { userId: rawTargetId } = await params;
  const targetId = parseInt(rawTargetId, 10);
  if (isNaN(targetId)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT u.user_id, u.full_name, u.email, u.dept_id, d.dept_name, u.semester,
       u.profile_pic_url, u.bio, u.role, u.created_at,
       (SELECT COUNT(*) FROM FOLLOWS WHERE followee_id = u.user_id AND status = 'ACCEPTED') AS followers_count,
       (SELECT COUNT(*) FROM FOLLOWS WHERE follower_id = u.user_id AND status = 'ACCEPTED') AS following_count,
       (SELECT 1 FROM FOLLOWS WHERE follower_id = :currentUserId AND followee_id = u.user_id AND status = 'ACCEPTED') AS is_following
FROM USERS u
LEFT JOIN DEPARTMENTS d ON u.dept_id = d.dept_id
WHERE u.user_id = :userIdVal AND u.is_active = 'Y'`,
      {
        currentUserId: currentUser?.USER_ID || null,
        userIdVal: targetId,
      },
    );
    if (!result.rows || result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const profile = result.rows[0];
    // Convert is_following from 1/0 to boolean (or leave as number, frontend handles)
    profile.IS_FOLLOWING = profile.IS_FOLLOWING === 1;
    return NextResponse.json(profile);
  } finally {
    if (conn) await conn.close();
  }
}





// ===================================
// app/api/users/[userId]/route.js – PUT method (keep GET as is)
export async function PUT(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawUserId } = await params;
  const targetUserId = parseInt(rawUserId, 10);
  if (user.USER_ID !== targetUserId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { full_name, bio, profile_pic_url } = await req.json();

  let conn;
  try {
    conn = await getConnection();
    const updates = [];
    const binds = { uidVal: targetUserId };
    if (full_name !== undefined) {
      updates.push("full_name = :nameVal");
      binds.nameVal = full_name;
    }
    if (bio !== undefined) {
      updates.push("bio = :bioVal");
      binds.bioVal = bio;
    }
    if (profile_pic_url !== undefined) {
      updates.push("profile_pic_url = :picVal");
      binds.picVal = profile_pic_url;
    }
    if (updates.length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }
    const sql = `UPDATE USERS SET ${updates.join(", ")}, updated_at = SYSTIMESTAMP WHERE user_id = :uidVal`;
    await conn.execute(sql, binds);
    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}