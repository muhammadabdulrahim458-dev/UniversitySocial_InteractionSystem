import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { comparePassword, generateToken } from "@/app/lib/auth";

export async function POST(req) {
  const { email, password } = await req.json();

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT user_id, password_hash, is_active, role FROM USERS WHERE email = :email`,
      [email],
    );

    if (!result.rows?.length) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }
    const user = result.rows[0];

    // Reject banned or inactive (suspended) accounts
    if (user.IS_ACTIVE !== "Y" || user.ROLE === "banned") {
      return NextResponse.json(
        {
          error:
            "Your account has been deactivated or banned. Contact support.",
        },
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
    return NextResponse.json({ token, userId: user.USER_ID, role: user.ROLE });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
