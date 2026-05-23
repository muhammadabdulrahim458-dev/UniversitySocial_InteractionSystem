import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";

export async function POST(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId } = await req.json();
  if (!postId || isNaN(parseInt(postId, 10))) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();
    // Check if already saved
    const existing = await conn.execute(
      `SELECT save_id FROM SAVED_POSTS WHERE user_id = :userIdVal AND post_id = :postIdVal`,
      [user.USER_ID, postId],
    );
    if (existing.rows && existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Post already saved" },
        { status: 409 },
      );
    }

    const result = await conn.execute(
      `INSERT INTO SAVED_POSTS (user_id, post_id) VALUES (:userIdVal, :postIdVal)
       RETURNING save_id INTO :saveIdVal`,
      {
        userIdVal: user.USER_ID,
        postIdVal: postId,
        saveIdVal: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    await conn.commit();
    return NextResponse.json({
      success: true,
      saveId: result.outBinds.saveIdVal[0],
    });
  } finally {
    if (conn) await conn.close();
  }
}

// get the list of all the saved posts
export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "20", 10);
  const offset = parseInt(searchParams.get("offset") || "0", 10);

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT p.post_id, p.content, p.post_type, p.created_at, p.like_count, p.comment_count,
              u.full_name, u.profile_pic_url
       FROM SAVED_POSTS sp
       JOIN POSTS p ON sp.post_id = p.post_id
       JOIN USERS u ON p.author_id = u.user_id
       WHERE sp.user_id = :userIdVal AND p.is_deleted = 'N'
       ORDER BY sp.created_at DESC
       OFFSET :offsetVal ROWS FETCH NEXT :limitVal ROWS ONLY`,
      {
        userIdVal: user.USER_ID,
        offsetVal: offset,
        limitVal: limit,
      },
    );

    // Convert CLOB content to string for each row
    const posts = (result.rows || []).map((row) => {
      if (
        row.CONTENT &&
        typeof row.CONTENT === "object" &&
        typeof row.CONTENT.getData === "function"
      ) {
        row.CONTENT = row.CONTENT.getData();
      }
      return row;
    });

    return NextResponse.json(posts);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch saved posts" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}