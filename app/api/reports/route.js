import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";
import oracledb from "oracledb";

export async function POST(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId, commentId, reason } = await req.json();

  // Validate: exactly one of postId or commentId must be provided
  if ((!postId && !commentId) || (postId && commentId)) {
    return NextResponse.json(
      { error: "Must provide either postId or commentId, not both" },
      { status: 400 },
    );
  }

  if (!reason || reason.trim() === "") {
    return NextResponse.json({ error: "Reason is required" }, { status: 400 });
  }

  let conn;
  try {
    conn = await getConnection();

    // Check if user already reported this specific content
    let existingCheck;
    if (postId) {
      existingCheck = await conn.execute(
        `SELECT report_id FROM REPORTS WHERE reporter_id = :userIdVal AND post_id = :postIdVal`,
        [user.USER_ID, postId],
      );
    } else {
      existingCheck = await conn.execute(
        `SELECT report_id FROM REPORTS WHERE reporter_id = :userIdVal AND comment_id = :commentIdVal`,
        [user.USER_ID, commentId],
      );
    }

    if (existingCheck.rows && existingCheck.rows.length > 0) {
      return NextResponse.json(
        { error: "You have already reported this content" },
        { status: 409 },
      );
    }

    // Insert report
    const result = await conn.execute(
      `INSERT INTO REPORTS (reporter_id, post_id, comment_id, reason, status)
       VALUES (:userIdVal, :postIdVal, :commentIdVal, :reasonVal, 'PENDING')
       RETURNING report_id INTO :reportIdVal`,
      {
        userIdVal: user.USER_ID,
        postIdVal: postId || null,
        commentIdVal: commentId || null,
        reasonVal: reason,
        reportIdVal: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
    );
    const reportId = result.outBinds.reportIdVal[0];
    await conn.commit();

    return NextResponse.json({ success: true, reportId });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to submit report" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
