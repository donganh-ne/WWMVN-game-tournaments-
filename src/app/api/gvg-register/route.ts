import { NextRequest } from "next/server";
import nodemailer from "nodemailer";
import dbConnect from "@/lib/mongodb";
import AppSetting from "@/models/AppSetting";
import { errorResponse, jsonResponse } from "@/lib/utils";

type RegisterBody = {
  guildName?: string;
  leaderName?: string;
  facebookLink?: string;
};

const SETTING_KEY = "gvgRegisterToEmail";
const SMTP_HOST_KEY = "smtpHost";
const SMTP_PORT_KEY = "smtpPort";
const SMTP_SECURE_KEY = "smtpSecure";
const SMTP_USER_KEY = "smtpUser";
const SMTP_PASS_KEY = "smtpPass";
const SMTP_FROM_KEY = "smtpFrom";
const DEFAULT_GVG_REGISTER_EMAIL = "wwmvnrishingwind@gmail.com";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function toBoolean(value: string | undefined, fallback: boolean): boolean {
  if (!value) return fallback;
  return value.toLowerCase() === "true";
}

function normalizePassword(value: string): string {
  return value.replaceAll(" ", "").trim();
}

export async function POST(req: NextRequest) {
  let body: RegisterBody;

  try {
    body = (await req.json()) as RegisterBody;
  } catch {
    return errorResponse("Dữ liệu không hợp lệ.");
  }

  const guildName = (body.guildName || "").trim();
  const leaderName = (body.leaderName || "").trim();
  const facebookLink = (body.facebookLink || "").trim();

  if (!guildName || !leaderName || !facebookLink) {
    return errorResponse("Vui lòng nhập đầy đủ thông tin.");
  }

  const settingsMap = new Map<string, string>();
  try {
    await dbConnect();
    const settings = await AppSetting.find({
      key: {
        $in: [
          SETTING_KEY,
          SMTP_HOST_KEY,
          SMTP_PORT_KEY,
          SMTP_SECURE_KEY,
          SMTP_USER_KEY,
          SMTP_PASS_KEY,
          SMTP_FROM_KEY,
        ],
      },
    }).lean<Array<{ key: string; value: string }>>();
    for (const s of settings) {
      settingsMap.set(s.key, (s.value || "").trim());
    }
  } catch {
    // Continue with env fallback when DB settings cannot be read.
  }

  const smtpHost = settingsMap.get(SMTP_HOST_KEY) || (process.env.SMTP_HOST || "").trim();
  const smtpPortRaw = settingsMap.get(SMTP_PORT_KEY) || (process.env.SMTP_PORT || "587").trim();
  const smtpPort = Number(smtpPortRaw);
  const smtpUser = settingsMap.get(SMTP_USER_KEY) || (process.env.SMTP_USER || "").trim();
  const smtpPass = normalizePassword(settingsMap.get(SMTP_PASS_KEY) || (process.env.SMTP_PASS || "").trim());
  const smtpFrom = settingsMap.get(SMTP_FROM_KEY) || (process.env.SMTP_FROM || "").trim() || smtpUser;

  const toEmail =
    settingsMap.get(SETTING_KEY) ||
    (process.env.GVG_REGISTER_TO_EMAIL || "").trim() ||
    DEFAULT_GVG_REGISTER_EMAIL ||
    smtpUser;

  if (!smtpHost || !smtpUser || !smtpPass || !smtpFrom || !toEmail || Number.isNaN(smtpPort)) {
    return errorResponse("Hệ thống email chưa được cấu hình đầy đủ.", 500);
  }

  const preferredSecure = toBoolean(settingsMap.get(SMTP_SECURE_KEY) || process.env.SMTP_SECURE, smtpPort === 465);

  const subject = `Đăng ký GVG bang hội ${guildName}`;
  const text = [
    `Tên bang hội: ${guildName}`,
    `Tên bang chủ: ${leaderName}`,
    `Facebook cá nhân: ${facebookLink}`,
  ].join("\n");

  const html = `
    <h2>Đăng ký GVG bang hội ${escapeHtml(guildName)}</h2>
    <p><strong>Tên bang hội:</strong> ${escapeHtml(guildName)}</p>
    <p><strong>Tên bang chủ:</strong> ${escapeHtml(leaderName)}</p>
    <p><strong>Facebook cá nhân:</strong> ${escapeHtml(facebookLink)}</p>
  `;

  async function sendWithSecureMode(secure: boolean): Promise<void> {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject,
      text,
      html,
    });
  }

  try {
    await sendWithSecureMode(preferredSecure);
    return jsonResponse({ ok: true });
  } catch (firstError) {
    const shouldRetry =
      (smtpPort === 587 && preferredSecure) ||
      (smtpPort === 465 && !preferredSecure);

    if (shouldRetry) {
      try {
        await sendWithSecureMode(!preferredSecure);
        return jsonResponse({ ok: true });
      } catch (retryError) {
        console.error("GVG register email retry failed:", retryError);
      }
    } else {
      console.error("GVG register email failed:", firstError);
    }

    return errorResponse("Không thể gửi đăng ký lúc này. Vui lòng thử lại sau.", 500);
  }
}
