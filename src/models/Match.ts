import mongoose, { Schema, Document, Model } from "mongoose";

export type MatchStatus = "upcoming" | "live" | "finished";
export type MatchWinner = "teamA" | "teamB" | "draw" | null;

export interface IMatch extends Document {
  teamA: string;
  teamACode: string; // e.g. "BRA" for flag lookups
  teamB: string;
  teamBCode: string;
  matchDate: Date;
  venue?: string;
  stage?: string; // e.g. "Group A", "Quarter Final"
  status: MatchStatus;

  finalScoreA?: number;
  finalScoreB?: number;
  winner: MatchWinner;
  isResultPublished: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const MatchSchema = new Schema<IMatch>(
  {
    teamA: { type: String, required: true, trim: true },
    teamACode: { type: String, required: true, trim: true, uppercase: true },
    teamB: { type: String, required: true, trim: true },
    teamBCode: { type: String, required: true, trim: true, uppercase: true },
    matchDate: { type: Date, required: true },
    venue: { type: String, trim: true },
    stage: { type: String, trim: true },
    status: {
      type: String,
      enum: ["upcoming", "live", "finished"],
      default: "upcoming",
    },

    finalScoreA: { type: Number, min: 0 },
    finalScoreB: { type: Number, min: 0 },
    winner: {
      type: String,
      enum: ["teamA", "teamB", "draw", null],
      default: null,
    },
    isResultPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

MatchSchema.index({ matchDate: 1 });
MatchSchema.index({ status: 1 });

export const Match: Model<IMatch> =
  mongoose.models.Match || mongoose.model<IMatch>("Match", MatchSchema);
