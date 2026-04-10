import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import Event from "@/models/Event";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";

export async function GET() {
  await dbConnect();
  const events = await Event.find()
    .populate("teams.teamId")
    .sort({ createdAt: -1 });
  return jsonResponse(events);
}

export async function POST(req: NextRequest) {
  const { error, user } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const body = await req.json();
  const { name, image, description, prizes } = body;

  if (!name) return errorResponse("Event name is required");

  const event = await Event.create({
    name,
    image: image || "",
    description: description || "",
    prizes: prizes || "",
    createdBy: user.id,
  });

  return jsonResponse(event, 201);
}
