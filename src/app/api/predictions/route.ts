import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Match } from "@/models/Match";
import { Prediction } from "@/models/Prediction";
import { getCurrentUser } from "@/lib/session";
import { ok, fail } from "@/lib/api-response";
import { predictionSchema } from "@/lib/validation";

// GET /api/predictions?matchId=...
// Returns the current user's prediction for a match, and — only if they
// have already submitted one — the community vote breakdown.
export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return fail("Not authenticated.", 401);

  const matchId = req.nextUrl.searchParams.get("matchId");
  if (!matchId) return fail("matchId query param is required.", 400);

  await dbConnect();

  const myPrediction = await Prediction.findOne({
    userId: user._id,
    matchId,
  }).lean();

  if (!myPrediction) {
    // Privacy rule: no stats until they've voted.
    return ok({ myPrediction: null, communityStats: null });
  }

  const all = await Prediction.find({ matchId }).select("predictedWinner").lean();
  const total = all.length;
  const counts = { teamA: 0, teamB: 0, draw: 0 };
  for (const p of all) {
    counts[p.predictedWinner] += 1;
  }

  const communityStats = {
    total,
    percentages: {
      teamA: total ? Math.round((counts.teamA / total) * 100) : 0,
      teamB: total ? Math.round((counts.teamB / total) * 100) : 0,
      draw: total ? Math.round((counts.draw / total) * 100) : 0,
    },
    counts,
  };

  return ok({ myPrediction, communityStats });
}

// POST /api/predictions  — submit a new prediction.
export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return fail("Not authenticated.", 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = predictionSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  const { matchId, predictedWinner, predictedScoreA, predictedScoreB } =
    parsed.data;

  await dbConnect();

  const match = await Match.findById(matchId);
  if (!match) return fail("Match not found.", 404);

  if (match.status !== "upcoming" || new Date(match.matchDate) <= new Date()) {
    return fail("Predictions are closed for this match — kickoff has passed.", 403);
  }

  const existing = await Prediction.findOne({ userId: user._id, matchId });
  if (existing) {
    return fail(
      "You have already submitted a prediction for this match. Use the edit endpoint to change it.",
      409
    );
  }

  try {
    const prediction = await Prediction.create({
      userId: user._id,
      matchId,
      predictedWinner,
      predictedScoreA,
      predictedScoreB,
    });
    return ok({ prediction }, 201);
  } catch (err: unknown) {
    // Race-condition guard: unique index also enforces one-per-match server-side.
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code?: number }).code === 11000
    ) {
      return fail("You have already submitted a prediction for this match.", 409);
    }
    throw err;
  }
}
