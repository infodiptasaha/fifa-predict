import mongoose, { Schema, Document, Model } from "mongoose";

export type UserRole = "user" | "admin";

export interface IUser extends Document {
  fullName: string;
  username: string;
  email: string;
  password: string; // bcrypt hash, never the plaintext
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  totalPoints: number;
  correctPredictions: number;
  wrongPredictions: number;

  emailVerificationTokenHash?: string;
  emailVerificationExpires?: Date;

  passwordResetTokenHash?: string;
  passwordResetExpires?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    totalPoints: { type: Number, default: 0 },
    correctPredictions: { type: Number, default: 0 },
    wrongPredictions: { type: Number, default: 0 },

    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },

    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

UserSchema.index({ totalPoints: -1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
