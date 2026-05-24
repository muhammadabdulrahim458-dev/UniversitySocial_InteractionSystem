import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId: rawPostId } = await params;
  const postId = parseInt(rawPostId, 10);
  if (isNaN(postId))
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });

  const { optionId } = await req.json();
  if (!optionId)
    return NextResponse.json({ error: "Option ID required" }, { status: 400 });

  let conn;
  try {
    conn = await getConnection();

    // Check if user already voted
    const existing = await conn.execute(
      `SELECT vote_id FROM POLL_VOTES WHERE user_id = :userIdVal AND post_id = :postIdVal`,
      [user.USER_ID, postId],
    );
    if (existing.rows && existing.rows.length > 0) {
      return NextResponse.json(
        { error: "You have already voted" },
        { status: 409 },
      );
    }

    // Insert vote
    await conn.execute(
      `INSERT INTO POLL_VOTES (user_id, post_id, option_id) VALUES (:userIdVal, :postIdVal, :optionIdVal)`,
      [user.USER_ID, postId, optionId],
    );
    await conn.commit();

    // Fetch updated options with vote counts
    const optsRes = await conn.execute(
      `SELECT option_id, option_text, vote_count FROM POLL_OPTIONS WHERE post_id = :postIdVal ORDER BY option_id`,
      [postId],
    );
    const updatedOptions = (optsRes.rows || []).map((row) => ({
      id: row.OPTION_ID,
      text: row.OPTION_TEXT,
      votes: row.VOTE_COUNT,
    }));

    return NextResponse.json({ success: true, options: updatedOptions });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to record vote" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
