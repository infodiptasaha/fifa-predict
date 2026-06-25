import { NextRequest } from "next/server";
import { AUTH_COOKIE_NAME, verifyAuthToken, JwtPayload } from "./auth";
import { dbConnect } from "./mongodb";
import { User, IUser } from "@/models/User";

/**
 * Reads and verifies the JWT from the httpOnly cookie on an incoming request.
 * Returns null if there is no valid session — callers decide how to respond.
 */
export function getTokenPayload(req: NextRequest): JwtPayload | null {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAuthToken(token);
}

/**
 * Loads the full current user document from the DB based on the request's
 * session cookie. Returns null if unauthenticated, deactivated, or the
 * referenced user no longer exists.
 */
export async function getCurrentUser(
  req: NextRequest
): Promise<IUser | null> {
  const payload = getTokenPayload(req);
  if (!payload) return null;

  await dbConnect();
  const user = await User.findById(payload.userId);
  if (!user || !user.isActive) return null;
  return user;
}

export async function requireAdmin(
  req: NextRequest
): Promise<IUser | null> {
  const user = await getCurrentUser(req);
  if (!user || user.role !== "admin") return null;
  return user;
}
