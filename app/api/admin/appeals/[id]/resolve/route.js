import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req, { params }) {
  const admin = await getUserFromRequest(req);
  if (!admin || admin.ROLE !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { decision, resolutionNote } = await req.json();

  let conn;
  try {
    conn = await getConnection();

    // Get appeal details (user_id, status) to check if pending
    const appealRes = await conn.execute(
      `SELECT user_id, status FROM APPEALS WHERE appeal_id = :idVal`,
      { idVal: id },
    );
    if (!appealRes.rows.length || appealRes.rows[0].STATUS !== "PENDING") {
      return NextResponse.json(
        { error: "Appeal not found or already resolved" },
        { status: 404 },
      );
    }
    const userId = appealRes.rows[0].USER_ID;

    // Update appeal status and resolved_at
    const newStatus = decision === "APPROVE" ? "APPROVED" : "REJECTED";
    await conn.execute(
      `UPDATE APPEALS SET status = :statusVal, resolved_at = SYSTIMESTAMP
       WHERE appeal_id = :idVal`,
      { statusVal: newStatus, idVal: id },
    );

    // Notify the user about the resolution
    const notificationType = "appeal_resolution";
    const notificationMessage =
      decision === "APPROVE"
        ? "Your appeal has been approved. An admin will review and revert the action shortly."
        : "Your appeal has been rejected. The original action remains.";

    await conn.execute(
      `INSERT INTO NOTIFICATIONS (user_id, actor_id, type, reference_id)
       VALUES (:uid, :aid, :type, :ref)`,
      {
        uid: userId,
        aid: admin.USER_ID,
        type: notificationType,
        ref: id,
      },
    );

    await conn.commit();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to resolve appeal" },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.close();
  }
}
