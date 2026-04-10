import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import Vod from "@/models/Vod";
import { getSession, jsonResponse, errorResponse } from "@/lib/utils";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  await dbConnect();
  const { id } = await params;
  const user = session.user as any;

  const vod = await Vod.findById(id);
  if (!vod) return errorResponse("VOD not found", 404);

  if (vod.uploadedBy.toString() !== user.id && user.role !== "admin" && user.role !== "root") {
    return errorResponse("Forbidden", 403);
  }

  const body = await req.json();
  const allowed = ["title", "thumbnail", "youtubeUrl"];
  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }

  const updated = await Vod.findByIdAndUpdate(id, update, { new: true })
    .populate("uploadedBy", "username");
  return jsonResponse(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  await dbConnect();
  const { id } = await params;
  const user = session.user as any;

  const vod = await Vod.findById(id);
  if (!vod) return errorResponse("VOD not found", 404);

  if (vod.uploadedBy.toString() !== user.id && user.role !== "admin" && user.role !== "root") {
    return errorResponse("Forbidden", 403);
  }

  await Vod.findByIdAndDelete(id);
  return jsonResponse({ message: "VOD deleted" });
}
