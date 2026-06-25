import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Match } from "@/models/Match";
import { ok, fail } from "@/lib/api-response";
import { requireAdmin } from "@/lib/session";
import { matchSchema } from "@/lib/validation";
import mongoose from "mongoose";

function isValidId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isValidId(id)) return fail("Invalid match id.", 400);

  await dbConnect();
  const match = await Match.findById(id).lean();
  if (!match) return fail("Match not found.", 404);

  return ok({ match });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("Admin access required.", 403);

  const { id } = await params;
  if (!isValidId(id)) return fail("Invalid match id.", 400);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = matchSchema.partial().safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  await dbConnect();

  const update: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.matchDate) {
    update.matchDate = new Date(parsed.data.matchDate);
  }

  const match = await Match.findByIdAndUpdate(id, update, { new: true });
  if (!match) return fail("Match not found.", 404);

  return ok({ match });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("Admin access required.", 403);

  const { id } = await params;
  if (!isValidId(id)) return fail("Invalid match id.", 400);

  await dbConnect();
  const match = await Match.findByIdAndDelete(id);
  if (!match) return fail("Match not found.", 404);

  return ok({ message: "Match deleted." });
}
