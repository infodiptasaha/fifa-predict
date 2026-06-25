import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is too short").max(100),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username must be at least 3 characters")
    .max(30)
    .regex(/^[a-z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[0-9]/, "Password must contain a number"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Email or username is required"), // email or username
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  token: z.string().min(10),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[0-9]/, "Password must contain a number"),
});

export const predictionSchema = z.object({
  matchId: z.string().min(1),
  predictedWinner: z.enum(["teamA", "teamB", "draw"]),
  predictedScoreA: z.number().int().min(0).max(20).optional(),
  predictedScoreB: z.number().int().min(0).max(20).optional(),
});

export const matchSchema = z.object({
  teamA: z.string().trim().min(1).max(60),
  teamACode: z.string().trim().min(2).max(5),
  teamB: z.string().trim().min(1).max(60),
  teamBCode: z.string().trim().min(2).max(5),
  matchDate: z.string().min(1), // ISO string from client
  venue: z.string().trim().max(120).optional(),
  stage: z.string().trim().max(60).optional(),
});

export const publishResultSchema = z.object({
  finalScoreA: z.number().int().min(0).max(50),
  finalScoreB: z.number().int().min(0).max(50),
});
