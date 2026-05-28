import { NextResponse } from "next/server";
import { getConnection } from "@/app/lib/db";

export async function GET() {
  let conn;
  try {
    conn = await getConnection();
    const result = await conn.execute(
      `SELECT dept_id, dept_name FROM DEPARTMENTS ORDER BY dept_name`,
    );
    return NextResponse.json(result.rows);
  } finally {
    if (conn) await conn.close();
  }
}
