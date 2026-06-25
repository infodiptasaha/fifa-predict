import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { forgotPasswordSchema } from "@/lib/validation";
import { generateSecureToken } from "@/lib/crypto-utils";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { ok, fail } from "@/lib/api-response";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = rateLimit(`forgot-password:${ip}`, 5, 15 * 60 * 1000);
  if (!allowed) {
    return fail("Too many requests. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  await dbConnect();

  const user = await User.findOne({ email: parsed.data.email });

  // Always return the same generic success message, whether or not the
  // account exists — prevents attackers from using this endpoint to
  // enumerate registered email addresses.
  const genericMessage =
    "If an account with that email exists, a password reset link has been sent.";

  if (!user) {
    return ok({ message: genericMessage });
  }

  const { raw, hash } = generateSecureToken();
  user.passwordResetTokenHash = hash;
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1h
  await user.save();

  try {
    await sendPasswordResetEmail(user.email, raw);
  } catch (err) {
    console.error("Failed to send password reset email:", err);
  }

  return ok({ message: genericMessage });
}
