import dbConnect from "@/lib/mongodb";
import AppSetting from "@/models/AppSetting";
import { errorResponse, jsonResponse, requireAuth } from "@/lib/utils";

const SETTING_KEY = "gvgRegisterToEmail";
const DEFAULT_GVG_REGISTER_EMAIL = "wwmvnrishingwind@gmail.com";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function GET() {
  const { error } = await requireAuth(["admin", "root"]);
  if (error) return error;

  await dbConnect();

  const setting = await AppSetting.findOne({ key: SETTING_KEY }).lean<{ value?: string } | null>();
  const fallback = process.env.GVG_REGISTER_TO_EMAIL || DEFAULT_GVG_REGISTER_EMAIL;
  const email = (setting?.value || fallback).trim();

  return jsonResponse({ email });
}

export async function PATCH(req: Request) {
  const { error } = await requireAuth(["admin", "root"]);
  if (error) return error;

  let body: { email?: string };
  try {
    body = (await req.json()) as { email?: string };
  } catch {
    return errorResponse("Dữ liệu không hợp lệ.");
  }

  const email = (body.email || "").trim().toLowerCase();
  if (!email) {
    return errorResponse("Email không được để trống.");
  }
  if (!isValidEmail(email)) {
    return errorResponse("Email không hợp lệ.");
  }

  await dbConnect();

  await AppSetting.findOneAndUpdate(
    { key: SETTING_KEY },
    { key: SETTING_KEY, value: email },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return jsonResponse({ ok: true, email });
}
