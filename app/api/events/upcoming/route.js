import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  const user = await getUserFromRequest(req);
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT post_id, title, event_date, location
       FROM POSTS
       WHERE post_type = 'Event'
         AND is_deleted = 'N'
         AND event_date > SYSTIMESTAMP
       ORDER BY event_date ASC
       FETCH FIRST 5 ROWS ONLY`,
    );
    const events = result.rows.map((row) => ({
      id: row.POST_ID,
      title: row.TITLE,
      date: row.EVENT_DATE,
      location: row.LOCATION,
    }));
    return NextResponse.json(events);
  } finally {
    if (conn) await conn.close();
  }
}
