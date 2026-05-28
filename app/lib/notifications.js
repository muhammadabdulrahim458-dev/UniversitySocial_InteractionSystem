import { getConnection } from "@/app/lib/db";

export async function createNotification(
  recipientId,
  actorId,
  type,
  referenceId,
) {
  if (recipientId === actorId) return; // Don't notify yourself
  let conn;
  try {
    conn = await getConnection();
    await conn.execute(
      `INSERT INTO NOTIFICATIONS (user_id, actor_id, type, reference_id)
       VALUES (:recipient, :actor, :type, :ref)`,
      [recipientId, actorId, type, referenceId || null],
    );
    await conn.commit();
  } catch (err) {
    console.error("Failed to create notification:", err);
  } finally {
    if (conn) await conn.close();
  }
}
