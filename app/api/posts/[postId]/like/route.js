import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

export async function POST(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const postId = parseInt(params.postId);

  let conn;
  try {
    conn = await getConnection();
    const existing = await conn.execute(
      `SELECT like_id FROM LIKES WHERE user_id = :uid AND post_id = :pid`,
      [user.USER_ID, postId],
    );
    if (existing.rows?.length) {
      return NextResponse.json({ error: "Already liked" }, { status: 409 });
    }
    await conn.execute(
      `INSERT INTO LIKES (user_id, post_id) VALUES (:uid, :pid)`,
      [user.USER_ID, postId],
    );
    // Trigger trg_like_count updates like_count automatically
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}

export async function DELETE(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const postId = parseInt(params.postId);

  let conn;
  try {
    conn = await getConnection();
    await conn.execute(
      `DELETE FROM LIKES WHERE user_id = :uid AND post_id = :pid`,
      [user.USER_ID, postId],
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } finally {
    if (conn) await conn.close();
  }
}
