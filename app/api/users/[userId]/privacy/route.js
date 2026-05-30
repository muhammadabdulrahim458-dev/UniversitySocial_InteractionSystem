import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawUserId } = await params;
  const targetUserId = parseInt(rawUserId, 10);
  if (user.USER_ID !== targetUserId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT profile_visibility, comment_permission FROM USER_PRIVACY_SETTINGS WHERE user_id = :uidVal`,
      { uidVal: user.USER_ID },
    );
    if (!result.rows.length) {
      // Insert default if missing
      await conn.execute(
        `INSERT INTO USER_PRIVACY_SETTINGS (user_id, profile_visibility, comment_permission)
         VALUES (:uid, 'PUBLIC', 'EVERYONE')`,
        { uid: user.USER_ID },
      );
      return NextResponse.json({
        profile_visibility: "PUBLIC",
        comment_permission: "EVERYONE",
      });
    }
    return NextResponse.json(result.rows[0]);
  } finally {
    if (conn) await conn.close();
  }
}

// put handler :
export async function PUT(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawUserId } = await params;
  const targetUserId = parseInt(rawUserId, 10);
  if (user.USER_ID !== targetUserId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { profile_visibility, comment_permission } = await req.json();
  let conn;
  try {
    conn = await getConnection();
    await conn.execute(
      `UPDATE USER_PRIVACY_SETTINGS SET profile_visibility = :visVal, comment_permission = :permVal
       WHERE user_id = :uidVal`,
      {
        visVal: profile_visibility,
        permVal: comment_permission,
        uidVal: user.USER_ID,
      },
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}