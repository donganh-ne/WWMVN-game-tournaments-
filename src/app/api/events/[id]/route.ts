import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import Event from "@/models/Event";
import Match from "@/models/Match";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await dbConnect();
  const { id } = await params;
  const event = await Event.findById(id).populate("teams.teamId");
  if (!event) return errorResponse("Event not found", 404);
  return jsonResponse(event);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id } = await params;
  const body = await req.json();
  const allowed = ["name", "image", "description", "prizes", "status"];
  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }

  const event = await Event.findByIdAndUpdate(id, update, { new: true }).populate("teams.teamId");
  if (!event) return errorResponse("Event not found", 404);

  return jsonResponse(event);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id } = await params;
  await Match.deleteMany({ eventId: id });
  const event = await Event.findByIdAndDelete(id);
  if (!event) return errorResponse("Event not found", 404);

  return jsonResponse({ message: "Event deleted" });
}
