import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import { comparePassword, hashPassword } from "@/app/lib/auth";

export async function PUT(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawUserId } = await params;
  const targetUserId = parseInt(rawUserId, 10);
  if (user.USER_ID !== targetUserId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { currentPassword, newPassword } = await req.json();
  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: "Missing passwords" }, { status: 400 });
  }
  if (newPassword.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters" },
      { status: 400 },
    );
  }

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT password_hash FROM USERS WHERE user_id = :uidVal`,
      { uidVal: user.USER_ID },
    );
    if (!result.rows.length) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const valid = await comparePassword(
      currentPassword,
      result.rows[0].PASSWORD_HASH,
    );
    if (!valid) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 401 },
      );
    }
    const newHash = await hashPassword(newPassword);
    await conn.execute(
      `UPDATE USERS SET password_hash = :hashVal, updated_at = SYSTIMESTAMP WHERE user_id = :uidVal`,
      { hashVal: newHash, uidVal: user.USER_ID },
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
