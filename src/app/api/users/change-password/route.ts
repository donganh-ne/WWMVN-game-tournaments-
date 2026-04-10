import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { getSession, jsonResponse, errorResponse } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { currentPassword, newPassword } = await req.json();
  if (!currentPassword || !newPassword) {
    return errorResponse("Vui lòng nhập mật khẩu hiện tại và mật khẩu mới");
  }
  if (newPassword.length < 6) {
    return errorResponse("Mật khẩu mới phải có ít nhất 6 ký tự");
  }

  await dbConnect();
  const user = await User.findById((session.user as any).id);
  if (!user) return errorResponse("User not found", 404);

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) return errorResponse("Mật khẩu hiện tại không đúng");

  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();

  return jsonResponse({ message: "Đổi mật khẩu thành công" });
}
