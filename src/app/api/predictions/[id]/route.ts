import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Match } from "@/models/Match";
import { Prediction } from "@/models/Prediction";
import { getCurrentUser } from "@/lib/session";
import { ok, fail } from "@/lib/api-response";
import { predictionSchema } from "@/lib/validation";
import mongoose from "mongoose";

const editSchema = predictionSchema.omit({ matchId: true });

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(req);
  if (!user) return fail("Not authenticated.", 401);

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return fail("Invalid prediction id.", 400);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = editSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  await dbConnect();

  const prediction = await Prediction.findById(id);
  if (!prediction) return fail("Prediction not found.", 404);

  // Ownership check — users can only ever edit their own predictions.
  if (prediction.userId.toString() !== user._id.toString()) {
    return fail("You do not have permission to edit this prediction.", 403);
  }

  const match = await Match.findById(prediction.matchId);
  if (!match) return fail("Associated match not found.", 404);

  if (match.status !== "upcoming" || new Date(match.matchDate) <= new Date()) {
    return fail("This prediction can no longer be edited — kickoff has passed.", 403);
  }

  prediction.predictedWinner = parsed.data.predictedWinner;
  prediction.predictedScoreA = parsed.data.predictedScoreA;
  prediction.predictedScoreB = parsed.data.predictedScoreB;
  await prediction.save();

  return ok({ prediction });
}
