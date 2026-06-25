import { MatchWinner } from "@/models/Match";
import { PredictedWinner } from "@/models/Prediction";

export interface ScoreResult {
  points: number;
  status: "won" | "lost";
}

/**
 * Central scoring rule, used in exactly one place so the point table
 * in the README/spec and the actual behavior never drift apart.
 *
 *  - Exact score match               -> 5 points
 *  - Correct winner/draw (not exact) -> 3 points
 *  - Wrong prediction                -> 0 points
 */
export function scorePrediction(params: {
  predictedWinner: PredictedWinner;
  predictedScoreA?: number;
  predictedScoreB?: number;
  actualWinner: MatchWinner;
  finalScoreA: number;
  finalScoreB: number;
}): ScoreResult {
  const {
    predictedWinner,
    predictedScoreA,
    predictedScoreB,
    actualWinner,
    finalScoreA,
    finalScoreB,
  } = params;

  const winnerCorrect = predictedWinner === actualWinner;

  const exactScoreGiven =
    predictedScoreA !== undefined && predictedScoreB !== undefined;
  const exactScoreCorrect =
    exactScoreGiven &&
    predictedScoreA === finalScoreA &&
    predictedScoreB === finalScoreB;

  if (exactScoreCorrect) {
    return { points: 5, status: "won" };
  }
  if (winnerCorrect) {
    return { points: 3, status: "won" };
  }
  return { points: 0, status: "lost" };
}
