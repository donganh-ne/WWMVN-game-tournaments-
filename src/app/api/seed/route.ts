import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function POST() {
  await dbConnect();

  const existing = await User.findOne({ role: "root" });
  if (existing) {
    return NextResponse.json({ error: "Root user already exists" }, { status: 400 });
  }

  const username = process.env.ROOT_USERNAME || "root";
  const password = process.env.ROOT_PASSWORD || "root123456";
  const hashed = await bcrypt.hash(password, 12);

  const root = await User.create({
    username,
    password: hashed,
    role: "root",
  });

  return NextResponse.json({
    message: "Root user created",
    username: root.username,
  });
}
