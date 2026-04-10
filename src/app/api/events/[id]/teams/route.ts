import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import Event from "@/models/Event";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id } = await params;
  const { teamId } = await req.json();

  const event = await Event.findById(id);
  if (!event) return errorResponse("Event not found", 404);

  const alreadyAdded = event.teams.some(
    (t: any) => t.teamId.toString() === teamId
  );
  if (alreadyAdded) return errorResponse("Team already in event");

  event.teams.push({ teamId, points: 0, wins: 0, losses: 0, rank: event.teams.length + 1 });
  await event.save();

  const updated = await Event.findById(id).populate("teams.teamId");
  return jsonResponse(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id } = await params;
  const { teamId } = await req.json();

  const event = await Event.findById(id);
  if (!event) return errorResponse("Event not found", 404);

  event.teams = event.teams.filter(
    (t: any) => t.teamId.toString() !== teamId
  );

  recalcRanks(event);
  await event.save();

  const updated = await Event.findById(id).populate("teams.teamId");
  return jsonResponse(updated);
}

function recalcRanks(event: any) {
  event.teams.sort((a: any, b: any) => b.points - a.points);
  event.teams.forEach((t: any, i: number) => {
    t.rank = i + 1;
  });
}
