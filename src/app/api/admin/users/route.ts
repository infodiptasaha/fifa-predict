import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { ok, fail } from "@/lib/api-response";
import { requireAdmin } from "@/lib/session";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("Admin access required.", 403);

  await dbConnect();

  const users = await User.find()
    .select("-emailVerificationTokenHash -passwordResetTokenHash")
    .sort({ createdAt: -1 })
    .lean();

  return ok({ users });
}
