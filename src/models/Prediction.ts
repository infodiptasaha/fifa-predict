import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type PredictedWinner = "teamA" | "teamB" | "draw";
export type PredictionStatus = "pending" | "won" | "lost";

export interface IPrediction extends Document {
  userId: Types.ObjectId;
  matchId: Types.ObjectId;
  predictedWinner: PredictedWinner;
  predictedScoreA?: number;
  predictedScoreB?: number;
  pointsEarned: number;
  status: PredictionStatus;

  createdAt: Date;
  updatedAt: Date;
}

const PredictionSchema = new Schema<IPrediction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    matchId: { type: Schema.Types.ObjectId, ref: "Match", required: true },
    predictedWinner: {
      type: String,
      enum: ["teamA", "teamB", "draw"],
      required: true,
    },
    predictedScoreA: { type: Number, min: 0 },
    predictedScoreB: { type: Number, min: 0 },
    pointsEarned: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["pending", "won", "lost"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// One prediction per user per match — enforced at the DB level, not just app level.
PredictionSchema.index({ userId: 1, matchId: 1 }, { unique: true });
PredictionSchema.index({ matchId: 1 });

export const Prediction: Model<IPrediction> =
  mongoose.models.Prediction ||
  mongoose.model<IPrediction>("Prediction", PredictionSchema);
