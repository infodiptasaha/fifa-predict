import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { ok, fail } from "@/lib/api-response";
import { dbConnect } from "@/lib/mongodb";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return fail("Not authenticated.", 401);

  return ok({
    id: user._id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    role: user.role,
    totalPoints: user.totalPoints,
    correctPredictions: user.correctPredictions,
    wrongPredictions: user.wrongPredictions,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  });
}

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return fail("Not authenticated.", 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  await dbConnect();
  if (parsed.data.fullName) {
    user.fullName = parsed.data.fullName;
  }
  await user.save();

  return ok({ message: "Profile updated.", fullName: user.fullName });
}
