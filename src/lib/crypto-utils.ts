import bcrypt from "bcryptjs";
import crypto from "crypto";

/**
 * IMPORTANT: this file uses Node's built-in `crypto` module and must only
 * be imported from API routes (Node.js runtime), never from middleware.ts
 * or any other code that runs on the Edge runtime — Edge does not support
 * Node's crypto module. JWT verification used by middleware lives in
 * `auth.ts` instead, which has no Node-only dependencies.
 */

const BCRYPT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * Generates a random token for email verification / password reset.
 * We return BOTH the raw token (sent to the user via email/link) and
 * its SHA-256 hash (stored in the DB). This means even if the database
 * leaks, the raw tokens cannot be reconstructed and used.
 */
export function generateSecureToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");
  return { raw, hash };
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}
