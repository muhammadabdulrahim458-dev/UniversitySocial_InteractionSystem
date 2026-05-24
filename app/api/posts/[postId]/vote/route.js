import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";

export async function POST(req, { params }) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId: rawPostId } = await params;
  const postId = parseInt(rawPostId, 10);
  if (isNaN(postId))
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });

  const { vote } = await req.json(); // vote = 'up' or 'down'
  if (!vote || !["up", "down"].includes(vote)) {
    return NextResponse.json({ error: "Invalid vote value" }, { status: 400 });
  }

  const voteValue = vote === "up" ? 1 : -1;

  let conn;
  try {
    conn = await getConnection();
    // ✅ changed bind variable names
    const existing = await conn.execute(
      `SELECT vote FROM QUESTION_VOTES WHERE user_id = :userIdVal AND post_id = :postIdVal`,
      [user.USER_ID, postId],
    );

    if (existing.rows && existing.rows.length > 0) {
      const oldVote = existing.rows[0].VOTE;
      if (oldVote === voteValue) {
        await conn.execute(
          `DELETE FROM QUESTION_VOTES WHERE user_id = :userIdVal AND post_id = :postIdVal`,
          [user.USER_ID, postId],
        );
      } else {
        await conn.execute(
          `UPDATE QUESTION_VOTES SET vote = :voteVal, updated_at = CURRENT_TIMESTAMP
           WHERE user_id = :userIdVal AND post_id = :postIdVal`,
          [voteValue, user.USER_ID, postId],
        );
      }
    } else {
      await conn.execute(
        `INSERT INTO QUESTION_VOTES (user_id, post_id, vote) VALUES (:userIdVal, :postIdVal, :voteVal)`,
        [user.USER_ID, postId, voteValue],
      );
    }
    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  } finally {
    if (conn) await conn.close();
  }
}
