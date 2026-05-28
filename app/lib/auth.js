import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { getConnection } from "./db";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRY = "7d";

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export async function getUserFromRequest(req) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);   // slice starts from token skipping the word Bearer
  try {
    const { userId } = verifyToken(token);
    const conn = await getConnection();
    const result = await conn.execute(
      `SELECT user_id, email, full_name, role, is_active FROM USERS WHERE user_id = :userId AND is_active = 'Y'`,
      [userId],
    );
    await conn.close();
    if (result.rows && result.rows.length > 0) {
      return result.rows[0];
    }
    return null;
  } catch (err) {
    return null;
  }
}
