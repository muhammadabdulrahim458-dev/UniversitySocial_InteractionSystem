import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

export async function POST(req, { params }) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const targetId = parseInt(params.userId);
  if (currentUser.USER_ID === targetId) {
    return NextResponse.json(
      { error: "Cannot follow yourself" },
      { status: 400 },
    );
  }

  let conn;
  try {
    conn = await getConnection();
    const existing = await conn.execute(
      `SELECT status FROM FOLLOWS WHERE follower_id = :fid AND followee_id = :tid`,
      [currentUser.USER_ID, targetId],
    );
    if (existing.rows?.length) {
      return NextResponse.json(
        { error: "Already following or request pending" },
        { status: 409 },
      );
    }
    // The trigger trg_follow_privacy will set status based on target's privacy
    await conn.execute(
      `INSERT INTO FOLLOWS (follower_id, followee_id) VALUES (:fid, :tid)`,
      [currentUser.USER_ID, targetId],
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
