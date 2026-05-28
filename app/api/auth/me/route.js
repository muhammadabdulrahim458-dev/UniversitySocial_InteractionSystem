import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT u.user_id, u.email, u.full_name, u.profile_pic_url, u.bio, u.role, u.semester, d.dept_name
       FROM USERS u
       LEFT JOIN DEPARTMENTS d ON u.dept_id = d.dept_id
       WHERE u.user_id = :userId`,
      [user.USER_ID],
    );
    if (!result.rows.length) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const row = result.rows[0];
    return NextResponse.json({
      userId: row.USER_ID,
      email: row.EMAIL,
      fullName: row.FULL_NAME,
      profilePicUrl: row.PROFILE_PIC_URL,
      bio: row.BIO,
      role: row.ROLE,
      semester: row.SEMESTER,
      department: row.DEPT_NAME,
    });
  } finally {
    if (conn) await conn.close();
  }
}
