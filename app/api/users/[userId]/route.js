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
export async function PUT(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawUserId } = await params;
  const targetUserId = parseInt(rawUserId, 10);
  if (user.USER_ID !== targetUserId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { full_name, bio, profile_pic_url, semester, dept_id } = await req.json();

  let conn;
  try {
    conn = await getConnection();
    await conn.execute(
      `UPDATE USERS SET full_name = COALESCE(:nameVal, full_name),
                     bio = COALESCE(:bioVal, bio),
                     profile_pic_url = COALESCE(:picVal, profile_pic_url),
                     semester = COALESCE(:semVal, semester),
                     dept_id = COALESCE(:deptVal, dept_id),
                     updated_at = CURRENT_TIMESTAMP
   WHERE user_id = :uidVal`,
      {
        nameVal: full_name || null,
        bioVal: bio || null,
        picVal: profile_pic_url || null,
        semVal: semester || null,
        deptVal: dept_id || null,
        uidVal: targetUserId,
      },
    );
    
    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
