import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const admin = await getUserFromRequest(req);
  if (!admin || admin.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  let conn;
  try {
    conn = await getConnection();
    const likePattern = `%${search}%`;
    const result = await conn.execute(
      `SELECT user_id, full_name, email, role, is_active
       FROM USERS
       WHERE full_name LIKE :likeVal OR email LIKE :likeVal
       ORDER BY user_id`,
      { likeVal: likePattern },
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}
