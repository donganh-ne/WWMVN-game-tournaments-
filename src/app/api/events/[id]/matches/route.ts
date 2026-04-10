import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import Match from "@/models/Match";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await dbConnect();
  const { id } = await params;
  const matches = await Match.find({ eventId: id })
    .populate("team1Id")
    .populate("team2Id")
    .populate("winnerId")
    .sort({ matchTime: 1 });
  return jsonResponse(matches);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id } = await params;
  const body = await req.json();
  const { roundName, team1Id, team2Id, matchTime, pointsAwarded } = body;

  if (!roundName || !team1Id || !team2Id || !matchTime) {
    return errorResponse("roundName, team1Id, team2Id, and matchTime are required");
  }

  const match = await Match.create({
    eventId: id,
    roundName,
    team1Id,
    team2Id,
    matchTime: new Date(matchTime),
    pointsAwarded: pointsAwarded || 3,
  });

  const populated = await Match.findById(match._id)
    .populate("team1Id")
    .populate("team2Id");

  return jsonResponse(populated, 201);
}
