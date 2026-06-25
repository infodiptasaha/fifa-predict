import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Match } from "@/models/Match";
import { ok, fail } from "@/lib/api-response";
import { requireAdmin } from "@/lib/session";
import { matchSchema } from "@/lib/validation";

// GET /api/matches?status=upcoming
export async function GET(req: NextRequest) {
  await dbConnect();

  const status = req.nextUrl.searchParams.get("status");
  const filter: Record<string, unknown> = {};
  if (status && ["upcoming", "live", "finished"].includes(status)) {
    filter.status = status;
  }

  const matches = await Match.find(filter).sort({ matchDate: 1 }).lean();
  return ok({ matches });
}

// POST /api/matches  (admin only)
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return fail("Admin access required.", 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = matchSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 422, parsed.error.flatten());
  }

  await dbConnect();

  const match = await Match.create({
    ...parsed.data,
    matchDate: new Date(parsed.data.matchDate),
    status: "upcoming",
  });

  return ok({ match }, 201);
}
