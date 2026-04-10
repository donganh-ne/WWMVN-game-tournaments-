import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Team from "@/models/Team";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id } = await params;
  const body = await req.json();

  if (body.newPassword) {
    if (body.newPassword.length < 6) {
      return errorResponse("Mật khẩu mới phải có ít nhất 6 ký tự");
    }
    const hashed = await bcrypt.hash(body.newPassword, 12);
    await User.findByIdAndUpdate(id, { password: hashed });
    delete body.newPassword;
  }

  delete body.password;
  delete body.role;

  const update = Object.keys(body).length > 0 ? body : undefined;
  const user = update
    ? await User.findByIdAndUpdate(id, update, { new: true }).select("-password")
    : await User.findById(id).select("-password");
  if (!user) return errorResponse("User not found", 404);

  return jsonResponse(user);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id } = await params;

  const user = await User.findById(id);
  if (!user) return errorResponse("User not found", 404);
  if (user.role === "root") return errorResponse("Cannot delete root user", 403);

  if (user.teamId) {
    await Team.findByIdAndDelete(user.teamId);
  }
  await User.findByIdAndDelete(id);

  return jsonResponse({ message: "User deleted" });
}
