import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { resetPasswordSchema } from "@/lib/validation";
import { hashPassword, hashToken } from "@/lib/crypto-utils";
import { ok, fail } from "@/lib/api-response";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = rateLimit(`reset-password:${ip}`, 5, 15 * 60 * 1000);
  if (!allowed) {
    return fail("Too many requests. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  const { email, token, password } = parsed.data;

  await dbConnect();

  const tokenHash = hashToken(token);
  const user = await User.findOne({
    email,
    passwordResetTokenHash: tokenHash,
  }).select("+passwordResetTokenHash +passwordResetExpires");

  if (!user) {
    return fail("Invalid or expired reset link.", 400);
  }

  if (
    !user.passwordResetExpires ||
    user.passwordResetExpires.getTime() < Date.now()
  ) {
    return fail("This reset link has expired. Please request a new one.", 400);
  }

  user.password = await hashPassword(password);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return ok({ message: "Password reset successfully. You can now log in." });
}
