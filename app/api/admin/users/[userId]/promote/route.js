import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req, { params }) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser || currentUser.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Await params (Next.js 15+)
  const { userId: rawUserId } = await params;
  const targetUserId = parseInt(rawUserId, 10);
  if (isNaN(targetUserId)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();

    // Check if target user exists - using :userId instead of :uid
    const userCheck = await conn.execute(
      `SELECT user_id, role FROM USERS WHERE user_id = :userId`,
      [targetUserId],
    );
    if (!userCheck.rows || userCheck.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (userCheck.rows[0].ROLE === "admin") {
      return NextResponse.json(
        { error: "User is already an admin" },
        { status: 409 },
      );
    }

    // Promote to admin
    await conn.execute(
      `UPDATE USERS SET role = 'admin' WHERE user_id = :userId`,
      [targetUserId],
    );

    // Log the action - using :userId again here
    await conn.execute(
      `INSERT INTO ADMIN_ACTIONS (admin_id, target_type, target_id, action_taken, reason)
             VALUES (:adminId, 'USER', :targetId, 'PROMOTE_TO_ADMIN', :reason)`,
      {
        adminId: currentUser.USER_ID,
        targetId: targetUserId,
        reason: `Promoted by admin ${currentUser.USER_ID}`,
      },
    );
    await conn.commit();

    return NextResponse.json({
      success: true,
      message: "User is now an admin",
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to promote user" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
