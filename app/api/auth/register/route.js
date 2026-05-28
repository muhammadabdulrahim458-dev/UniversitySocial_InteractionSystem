import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { hashPassword } from "@/app/lib/auth";


import oracledb from "oracledb";

export async function POST(req) {
  const { email, password, fullName, deptId, role,semester } = await req.json();

  if (!email.endsWith("@university.edu")) {
    return NextResponse.json(
      { error: "Invalid email domain" },
      { status: 400 },
    );
  }

  // Prevent users from registering as admin
  if (role === "admin") {
    return NextResponse.json(
      { error: "Admin role cannot be self‑assigned" },
      { status: 403 },
    );
  }

  const hashed = await hashPassword(password);
  let conn;
  try {
    conn = await getConnection();

    // Check existing user
    const existing = await conn.execute(
      `SELECT user_id FROM USERS WHERE email = :email`,
      [email],
    );
    if (existing.rows?.length) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 },
      );
    }

    // Insert user (inactive until email verification)
    const result = await conn.execute(
      `INSERT INTO USERS (email, password_hash, full_name, dept_id, role, semester, is_active)
   VALUES (:email, :pwd, :name, :dept, :role, :sem, 'N')
   RETURNING user_id INTO :userId`,
      {
        email,
        pwd: hashed,
        name: fullName,
        dept: deptId,
        role,
        sem: semester || null, // <-- Add this line, default to null if not provided
        userId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    const userId = result.outBinds.userId[0];
    await conn.commit();

    await conn.execute(
      `UPDATE USERS SET is_active = 'Y' WHERE user_id = :userId`,
      [userId],
    );
    // Create default privacy settings
    await conn.execute(
      `INSERT INTO USER_PRIVACY_SETTINGS (user_id) VALUES (:userId)`,
      [userId],
    );
    await conn.commit();

    // // Send verification email
    // const token = generateEmailVerificationToken(userId, email);
    // await sendVerificationEmail(email, token);

    // return NextResponse.json({
    //   message: "User registered. Please verify your email.",
    // });

    return NextResponse.json({
      message: "User registered and activated (test mode).",
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}
