import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { ok, fail } from "@/lib/api-response";
import { requireAdmin } from "@/lib/session";
import mongoose from "mongoose";
import { z } from "zod";

const updateSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(["user", "admin"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("Admin access required.", 403);

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return fail("Invalid user id.", 400);

  // Prevent an admin from accidentally locking themselves out.
  if (id === admin._id.toString()) {
    return fail("You cannot modify your own admin account through this endpoint.", 400);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  await dbConnect();

  const user = await User.findByIdAndUpdate(id, parsed.data, { new: true }).select(
    "-emailVerificationTokenHash -passwordResetTokenHash"
  );

  if (!user) return fail("User not found.", 404);

  return ok({ user });
}
