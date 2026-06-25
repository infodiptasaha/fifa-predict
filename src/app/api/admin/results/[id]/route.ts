import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Match } from "@/models/Match";
import { Prediction } from "@/models/Prediction";
import { User } from "@/models/User";
import { ok, fail } from "@/lib/api-response";
import { requireAdmin } from "@/lib/session";
import { publishResultSchema } from "@/lib/validation";
import { scorePrediction } from "@/lib/scoring";
import mongoose from "mongoose";
import { MatchWinner } from "@/models/Match";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("Admin access required.", 403);

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return fail("Invalid match id.", 400);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = publishResultSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  await dbConnect();

  const match = await Match.findById(id);
  if (!match) return fail("Match not found.", 404);

  if (match.isResultPublished) {
    return fail("Result has already been published for this match.", 409);
  }

  const { finalScoreA, finalScoreB } = parsed.data;
  let winner: MatchWinner;
  if (finalScoreA > finalScoreB) winner = "teamA";
  else if (finalScoreB > finalScoreA) winner = "teamB";
  else winner = "draw";

  match.finalScoreA = finalScoreA;
  match.finalScoreB = finalScoreB;
  match.winner = winner;
  match.status = "finished";
  match.isResultPublished = true;
  await match.save();

  // Score every prediction for this match.
  const predictions = await Prediction.find({ matchId: match._id });

  let wonCount = 0;
  let lostCount = 0;

  const bulkUserUpdates: Array<{
    userId: mongoose.Types.ObjectId;
    pointsDelta: number;
    won: boolean;
  }> = [];

  for (const prediction of predictions) {
    const result = scorePrediction({
      predictedWinner: prediction.predictedWinner,
      predictedScoreA: prediction.predictedScoreA,
      predictedScoreB: prediction.predictedScoreB,
      actualWinner: winner,
      finalScoreA,
      finalScoreB,
    });

    prediction.pointsEarned = result.points;
    prediction.status = result.status;
    await prediction.save();

    if (result.status === "won") wonCount++;
    else lostCount++;

    bulkUserUpdates.push({
      userId: prediction.userId,
      pointsDelta: result.points,
      won: result.status === "won",
    });
  }

  // Apply aggregate stat updates per user.
  for (const u of bulkUserUpdates) {
    await User.findByIdAndUpdate(u.userId, {
      $inc: {
        totalPoints: u.pointsDelta,
        correctPredictions: u.won ? 1 : 0,
        wrongPredictions: u.won ? 0 : 1,
      },
    });
  }

  return ok({
    message: "Result published and predictions scored.",
    match,
    scored: {
      total: predictions.length,
      won: wonCount,
      lost: lostCount,
    },
  });
}
