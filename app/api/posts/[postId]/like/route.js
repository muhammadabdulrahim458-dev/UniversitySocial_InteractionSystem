import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import { createNotification } from "@/app/lib/notifications";

// Helper function to safely extract and parse postId from params
async function getPostId(params) {
  const resolvedParams = await params;
  const postId = parseInt(resolvedParams.postId, 10);
  if (isNaN(postId)) throw new Error("Invalid post ID");
  return postId;
}

export async function POST(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let postId, conn;
  try {
    postId = await getPostId(params);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  try {
    conn = await getConnection();
    const existing = await conn.execute(
      `SELECT like_id FROM LIKES WHERE user_id = :userIdValue AND post_id = :postIdValue`,
      [user.USER_ID, postId],
    );
    if (existing.rows?.length) {
      return NextResponse.json({ error: "Already liked" }, { status: 409 });
    }
    await conn.execute(
      `INSERT INTO LIKES (user_id, post_id) VALUES (:userIdValue, :postIdValue)`,
      [user.USER_ID, postId],
    );

    // --- Notification: notify post author ---
    const authorResult = await conn.execute(
      `SELECT author_id FROM POSTS WHERE post_id = :postId`,
      [postId],
    );
    if (authorResult.rows?.length) {
      const authorId = authorResult.rows[0].AUTHOR_ID;
      await createNotification(authorId, user.USER_ID, "like", postId);
    }

    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to like post" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}

export async function DELETE(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let postId, conn;
  try {
    postId = await getPostId(params);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  try {
    conn = await getConnection();
    await conn.execute(
      `DELETE FROM LIKES WHERE user_id = :userIdValue AND post_id = :postIdValue`,
      [user.USER_ID, postId],
    );
    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to unlike post" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
