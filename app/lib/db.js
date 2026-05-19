// lib/db.js
import oracledb from "oracledb";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

let pool = null;

export async function getConnection() {
  if (!pool) {
    pool = await oracledb.createPool({
      user: process.env.ORACLE_USER,
      password: process.env.ORACLE_PASSWORD,
      connectString: process.env.ORACLE_DSN,
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 1,
      fetchAsString: ["CLOB"], // 👈 This converts CLOBs to strings automatically
    });
  }
  return pool.getConnection();
}
