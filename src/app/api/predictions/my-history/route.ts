import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Prediction } from "@/models/Prediction";
import { getCurrentUser } from "@/lib/session";
import { ok, fail } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return fail("Not authenticated.", 401);

  await dbConnect();

  const predictions = await Prediction.find({ userId: user._id })
    .populate("matchId")
    .sort({ createdAt: -1 })
    .lean();

  const totalGraded = predictions.filter((p) => p.status !== "pending").length;
  const won = predictions.filter((p) => p.status === "won").length;
  const lost = predictions.filter((p) => p.status === "lost").length;
  const accuracy = totalGraded ? Math.round((won / totalGraded) * 100) : 0;

  return ok({
    predictions,
    stats: {
      totalPredictions: predictions.length,
      won,
      lost,
      pending: predictions.length - totalGraded,
      accuracy,
      totalPoints: user.totalPoints,
    },
  });
}
