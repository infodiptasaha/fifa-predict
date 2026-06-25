import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { loginSchema } from "@/lib/validation";
import { signAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { verifyPassword } from "@/lib/crypto-utils";
import { ok, fail } from "@/lib/api-response";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { env } from "@/lib/env";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed } = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!allowed) {
    return fail("Too many login attempts. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  const { identifier, password } = parsed.data;
  const normalized = identifier.trim().toLowerCase();

  await dbConnect();

  const user = await User.findOne({
    $or: [{ email: normalized }, { username: normalized }],
  }).select("+password");

  // Generic message regardless of whether the user exists or password is
  // wrong — avoids leaking which accounts exist.
  const genericError = "Invalid email/username or password.";

  if (!user) {
    return fail(genericError, 401);
  }

  if (!user.isActive) {
    return fail(
      "This account has been deactivated. Please contact support.",
      403
    );
  }

  const passwordMatches = await verifyPassword(password, user.password);
  if (!passwordMatches) {
    return fail(genericError, 401);
  }

  if (!user.isVerified) {
    return fail(
      "Please verify your email address before logging in.",
      403
    );
  }

  const token = signAuthToken({ userId: user._id.toString(), role: user.role });

  const response = ok({
    user: {
      id: user._id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      role: user.role,
      totalPoints: user.totalPoints,
    },
  });

  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // 7 days, matches JWT_EXPIRES_IN default
  });

  return response;
}
