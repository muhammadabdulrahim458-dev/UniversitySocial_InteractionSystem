import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { comparePassword, generateToken } from "@/app/lib/auth";

export async function POST(req) {
  const { email, password } = await req.json();
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT user_id, password_hash, is_active FROM USERS WHERE email = :email`,
      [email],
    );
    if (!result.rows?.length) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }
    const user = result.rows[0];

    // In development, allow login even if not activated (for testing)
    // In production, enforce active check
    const isDev = process.env.NODE_ENV === "development";
    if (!isDev && user.IS_ACTIVE !== "Y") {
      return NextResponse.json(
        { error: "Email not verified or account deactivated" },
        { status: 401 },
      );
    }

    const valid = await comparePassword(password, user.PASSWORD_HASH);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    // Update last_login
    await conn.execute(
      `UPDATE USERS SET last_login = CURRENT_TIMESTAMP WHERE user_id = :userId`,
      [user.USER_ID],
    );
    await conn.commit();

    const token = generateToken(user.USER_ID);
    return NextResponse.json({ token, userId: user.USER_ID });
  } finally {
    if (conn) await conn.close();
  }
}
