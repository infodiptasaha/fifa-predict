import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Prediction } from "@/models/Prediction";
import { ok } from "@/lib/api-response";
import mongoose from "mongoose";

type Period = "daily" | "weekly" | "monthly" | "tournament";

function getStartDate(period: Period): Date | null {
  const now = new Date();
  switch (period) {
    case "daily": {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      return d;
    }
    case "weekly": {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      return d;
    }
    case "monthly": {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      return d;
    }
    case "tournament":
    default:
      return null; // all-time, no lower bound
  }
}

// GET /api/leaderboard?period=daily|weekly|monthly|tournament&limit=50
export async function GET(req: NextRequest) {
  await dbConnect();

  const periodParam = (req.nextUrl.searchParams.get("period") ||
    "tournament") as Period;
  const period: Period = ["daily", "weekly", "monthly", "tournament"].includes(
    periodParam
  )
    ? periodParam
    : "tournament";

  const limit = Math.min(
    Number(req.nextUrl.searchParams.get("limit")) || 100,
    200
  );

  const startDate = getStartDate(period);

  const matchStage: Record<string, unknown> = { status: { $ne: "pending" } };
  if (startDate) {
    matchStage.updatedAt = { $gte: startDate };
  }

  const pipeline: mongoose.PipelineStage[] = [
    { $match: matchStage },
    {
      $group: {
        _id: "$userId",
        totalPoints: { $sum: "$pointsEarned" },
        correctPredictions: {
          $sum: { $cond: [{ $eq: ["$status", "won"] }, 1, 0] },
        },
        wrongPredictions: {
          $sum: { $cond: [{ $eq: ["$status", "lost"] }, 1, 0] },
        },
      },
    },
    {
      $addFields: {
        totalGraded: { $add: ["$correctPredictions", "$wrongPredictions"] },
      },
    },
    {
      $addFields: {
        accuracy: {
          $cond: [
            { $eq: ["$totalGraded", 0] },
            0,
            {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$correctPredictions", "$totalGraded"] },
                    100,
                  ],
                },
                0,
              ],
            },
          ],
        },
      },
    },
    { $sort: { totalPoints: -1, accuracy: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        _id: 0,
        userId: "$_id",
        username: "$user.username",
        fullName: "$user.fullName",
        totalPoints: 1,
        correctPredictions: 1,
        wrongPredictions: 1,
        accuracy: 1,
      },
    },
  ];

  const results = await Prediction.aggregate(pipeline);

  const leaderboard = results.map((row, index) => ({
    rank: index + 1,
    ...row,
  }));

  return ok({ period, leaderboard });
}
