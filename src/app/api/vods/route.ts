import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import Vod from "@/models/Vod";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";
import { getSession } from "@/lib/utils";

export async function GET() {
  await dbConnect();
  const vods = await Vod.find()
    .populate("uploadedBy", "username")
    .sort({ createdAt: -1 });
  return jsonResponse(vods);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  await dbConnect();
  const body = await req.json();
  const { title, thumbnail, youtubeUrl } = body;

  if (!title || !youtubeUrl) {
    return errorResponse("Title and YouTube URL are required");
  }

  const vod = await Vod.create({
    title,
    thumbnail: thumbnail || "",
    youtubeUrl,
    uploadedBy: (session.user as any).id,
  });

  const populated = await Vod.findById(vod._id).populate("uploadedBy", "username");
  return jsonResponse(populated, 201);
}
