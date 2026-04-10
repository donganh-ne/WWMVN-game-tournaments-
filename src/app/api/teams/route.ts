import dbConnect from "@/lib/mongodb";
import Team from "@/models/Team";
import { jsonResponse } from "@/lib/utils";

export async function GET() {
  await dbConnect();
  const teams = await Team.find({ name: { $ne: "" } })
    .populate("userId", "username")
    .sort({ name: 1 });
  return jsonResponse(teams);
}
