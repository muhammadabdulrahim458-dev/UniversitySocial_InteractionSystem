import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import { createNotification } from "@/app/lib/notifications";

// Helper to safely get and parse userId from the params Promise
async function getUserId(params) {
  const resolvedParams = await params;
  const userId = parseInt(resolvedParams.userId, 10);
  if (isNaN(userId)) {
    throw new Error("Invalid user ID");
  }
  return userId;
}

export async function POST(req, { params }) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let targetId;
  try {
    targetId = await getUserId(params);
    if (currentUser.USER_ID === targetId) {
      return NextResponse.json(
        { error: "You cannot follow yourself" },
        { status: 400 },
      );
    }
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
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
    await conn.execute(
      `INSERT INTO FOLLOWS (follower_id, followee_id) VALUES (:fid, :tid)`,
      [currentUser.USER_ID, targetId],
    );

    // --- Notification: notify the followed user ---
    await createNotification(targetId, currentUser.USER_ID, "follow", null);

    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to follow user" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}

export async function DELETE(req, { params }) {
  const currentUser = await getUserFromRequest(req);
  if (!currentUser)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId: rawTargetId } = await params;
  const targetId = parseInt(rawTargetId, 10);
  if (isNaN(targetId)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();
    await conn.execute(
      `DELETE FROM FOLLOWS WHERE follower_id = :followerIdVal AND followee_id = :followeeIdVal`,
      [currentUser.USER_ID, targetId],
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
