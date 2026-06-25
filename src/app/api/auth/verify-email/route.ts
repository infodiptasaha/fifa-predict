import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { hashToken } from "@/lib/crypto-utils";
import { ok, fail } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const { token, email } = (body as { token?: string; email?: string }) || {};
  if (!token || !email) {
    return fail("Token and email are required.", 400);
  }

  await dbConnect();

  const tokenHash = hashToken(token);
  const user = await User.findOne({
    email: email.toLowerCase().trim(),
    emailVerificationTokenHash: tokenHash,
  }).select("+emailVerificationTokenHash +emailVerificationExpires");

  if (!user) {
    return fail("Invalid or expired verification link.", 400);
  }

  if (
    !user.emailVerificationExpires ||
    user.emailVerificationExpires.getTime() < Date.now()
  ) {
    return fail(
      "This verification link has expired. Please request a new one.",
      400
    );
  }

  user.isVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  return ok({ message: "Email verified successfully. You can now log in." });
}
