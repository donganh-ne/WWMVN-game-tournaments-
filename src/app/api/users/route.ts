import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Team from "@/models/Team";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";

export async function GET() {
  const { error, user } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();

  const filter: Record<string, unknown> = {};
  if (user.role === "admin") {
    filter.role = "user";
    filter.createdBy = user.id;
  }

  const users = await User.find(filter)
    .select("-password")
    .populate("teamId")
    .sort({ createdAt: -1 });

  return jsonResponse(users);
}

export async function POST(req: NextRequest) {
  const { error, user: currentUser } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const body = await req.json();
  const { username, password, role } = body;

  if (!username || !password) {
    return errorResponse("Username and password are required");
  }

  if (currentUser.role === "admin" && role !== "user") {
    return errorResponse("Admin can only create user accounts");
  }

  if (currentUser.role === "root" && role && !["admin", "user"].includes(role)) {
    return errorResponse("Invalid role");
  }

  const exists = await User.findOne({ username });
  if (exists) {
    return errorResponse("Username already exists");
  }

  const hashed = await bcrypt.hash(password, 12);
  const newUser = await User.create({
    username,
    password: hashed,
    role: currentUser.role === "root" ? (role || "admin") : "user",
    createdBy: currentUser.id,
  });

  if (newUser.role === "user") {
    const team = await Team.create({ userId: newUser._id });
    newUser.teamId = team._id;
    await newUser.save();
  }

  const result = await User.findById(newUser._id).select("-password").populate("teamId");
  return jsonResponse(result, 201);
}
