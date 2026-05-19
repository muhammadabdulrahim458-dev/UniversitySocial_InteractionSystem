import nodemailer from "nodemailer";
import jwt from "jsonwebtoken";

const EMAIL_SECRET = process.env.JWT_SECRET; // reuse same secret or separate

export function generateEmailVerificationToken(userId, email) {
  return jwt.sign({ userId, email }, EMAIL_SECRET, { expiresIn: "24h" });
}

export function verifyEmailToken(token) {
  return jwt.verify(token, EMAIL_SECRET);
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendVerificationEmail(to, token) {
  const url = `${process.env.BASE_URL}/api/auth/verify-email?token=${token}`;
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: "Verify your email",
    html: `Click <a href="${url}">here</a> to verify your email.`,
  });
}
