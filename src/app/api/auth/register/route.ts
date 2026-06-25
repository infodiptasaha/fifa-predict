import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validation";
import { hashPassword } from "@/lib/crypto-utils";
import { ok, fail } from "@/lib/api-response";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

// NOTE: Email verification is currently disabled — accounts are marked
// verified immediately on registration so users can log in right away
// without needing SMTP configured. To re-enable verification, restore
// generateSecureToken + sendVerificationEmail and set isVerified: false
// below (see git history / README for the original flow).

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = rateLimit(`register:${ip}`, 5, 15 * 60 * 1000);
  if (!allowed) {
    return fail("Too many registration attempts. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  const { fullName, username, email, password } = parsed.data;

  await dbConnect();

  const existing = await User.findOne({
    $or: [{ email }, { username }],
  }).select("_id email username");

  if (existing) {
    // Don't reveal which field collided in detail beyond what's needed for UX.
    const field = existing.email === email ? "email" : "username";
    return fail(`An account with this ${field} already exists.`, 409);
  }

  const hashedPassword = await hashPassword(password);

  const user = await User.create({
    fullName,
    username,
    email,
    password: hashedPassword,
    role: "user",
    isVerified: true, // email verification disabled — see note above
  });

  return ok(
    {
      message: "Account created. You can now log in.",
      userId: user._id,
    },
    201
  );
}
