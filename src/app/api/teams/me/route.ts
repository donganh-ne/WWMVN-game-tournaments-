import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import Team from "@/models/Team";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";

export async function GET() {
  const { error, user } = await requireAuth();
  if (error) return error;

  await dbConnect();
  const team = await Team.findOne({ userId: user.id });
  if (!team) return errorResponse("Team not found", 404);

  return jsonResponse(team);
}

export async function PATCH(req: NextRequest) {
  const { error, user } = await requireAuth();
  if (error) return error;

  await dbConnect();
  const body = await req.json();
  const allowed = ["name", "leaderName", "members", "image"];
  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }

  const team = await Team.findOneAndUpdate(
    { userId: user.id },
    { $set: update },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );

  return jsonResponse(team);
}
