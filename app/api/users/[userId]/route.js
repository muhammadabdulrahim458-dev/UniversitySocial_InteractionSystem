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
      `SELECT user_id, full_name, email, dept_id, profile_pic_url, bio, role, created_at
       FROM USERS WHERE user_id = :userIdVal AND is_active = 'Y'`,
      [targetId],
    );
    if (!result.rows || result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const profile = result.rows[0];
    // Check if private profile – implement visibility logic if needed
    return NextResponse.json(profile);
  } finally {
    if (conn) await conn.close();
  }
}


// to update the profile but authorized
export async function PUT(req, { params }) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawTargetId } = await params;
  const targetId = parseInt(rawTargetId, 10);
  if (targetId !== currentUser.USER_ID) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { full_name, bio, profile_pic_url } = await req.json();
  let conn;
  try {
    conn = await getConnection();
    await conn.execute(
      `UPDATE USERS SET full_name = COALESCE(:nameVal, full_name),
                        bio = COALESCE(:bioVal, bio),
                        profile_pic_url = COALESCE(:picVal, profile_pic_url),
                        updated_at = CURRENT_TIMESTAMP
       WHERE user_id = :userIdVal`,
      {
        nameVal: full_name,
        bioVal: bio,
        picVal: profile_pic_url,
        userIdVal: currentUser.USER_ID,
      },
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}