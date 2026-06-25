import nodemailer from "nodemailer";
import { env } from "./env";

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
      // No SMTP configured — fall back to logging so local dev doesn't crash.
      return null;
    }
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }
  return transporter;
}

async function sendMail(to: string, subject: string, html: string) {
  const t = getTransporter();
  if (!t) {
    console.log(
      `[mailer] SMTP not configured — would send to ${to}\nSubject: ${subject}\n${html}`
    );
    return;
  }
  await t.sendMail({ from: env.SMTP_FROM, to, subject, html });
}

export async function sendVerificationEmail(to: string, rawToken: string) {
  const link = `${env.APP_URL}/verify-email?token=${rawToken}&email=${encodeURIComponent(
    to
  )}`;
  await sendMail(
    to,
    "Verify your FIFA Predict account",
    `<div style="font-family:sans-serif;max-width:480px;margin:auto">
      <h2 style="color:#0a8a3c">Welcome to FIFA Predict ⚽</h2>
      <p>Confirm your email address to start predicting World Cup matches.</p>
      <p><a href="${link}" style="background:#0a8a3c;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">Verify Email</a></p>
      <p>Or paste this link into your browser:<br/>${link}</p>
      <p style="color:#888;font-size:12px">This link expires in 24 hours. If you didn't create this account, you can ignore this email.</p>
    </div>`
  );
}

export async function sendPasswordResetEmail(to: string, rawToken: string) {
  const link = `${env.APP_URL}/reset-password?token=${rawToken}&email=${encodeURIComponent(
    to
  )}`;
  await sendMail(
    to,
    "Reset your FIFA Predict password",
    `<div style="font-family:sans-serif;max-width:480px;margin:auto">
      <h2 style="color:#0a8a3c">Password Reset Request</h2>
      <p>We received a request to reset your password. This link expires in 1 hour.</p>
      <p><a href="${link}" style="background:#0a8a3c;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">Reset Password</a></p>
      <p>Or paste this link into your browser:<br/>${link}</p>
      <p style="color:#888;font-size:12px">If you didn't request this, you can safely ignore this email — your password will not change.</p>
    </div>`
  );
}
