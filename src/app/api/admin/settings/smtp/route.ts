import dbConnect from "@/lib/mongodb";
import AppSetting from "@/models/AppSetting";
import { errorResponse, jsonResponse, requireAuth } from "@/lib/utils";

const SMTP_HOST_KEY = "smtpHost";
const SMTP_PORT_KEY = "smtpPort";
const SMTP_SECURE_KEY = "smtpSecure";
const SMTP_USER_KEY = "smtpUser";
const SMTP_PASS_KEY = "smtpPass";
const SMTP_FROM_KEY = "smtpFrom";

function toBoolean(value: string | undefined, fallback: boolean): boolean {
  if (!value) return fallback;
  return value.toLowerCase() === "true";
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function GET() {
  const { error } = await requireAuth(["admin", "root"]);
  if (error) return error;

  await dbConnect();

  const keys = [SMTP_HOST_KEY, SMTP_PORT_KEY, SMTP_SECURE_KEY, SMTP_USER_KEY, SMTP_PASS_KEY, SMTP_FROM_KEY];
  const settings = await AppSetting.find({ key: { $in: keys } }).lean<Array<{ key: string; value: string }>>();
  const map = new Map<string, string>();
  for (const s of settings) map.set(s.key, (s.value || "").trim());

  const host = map.get(SMTP_HOST_KEY) || (process.env.SMTP_HOST || "").trim();
  const port = Number(map.get(SMTP_PORT_KEY) || (process.env.SMTP_PORT || "587").trim());
  const secure = toBoolean(map.get(SMTP_SECURE_KEY) || process.env.SMTP_SECURE, port === 465);
  const user = map.get(SMTP_USER_KEY) || (process.env.SMTP_USER || "").trim();
  const from = map.get(SMTP_FROM_KEY) || (process.env.SMTP_FROM || "").trim() || user;
  const hasPassword = Boolean(map.get(SMTP_PASS_KEY) || (process.env.SMTP_PASS || "").trim());

  return jsonResponse({ host, port, secure, user, from, hasPassword });
}

export async function PATCH(req: Request) {
  const { error } = await requireAuth(["admin", "root"]);
  if (error) return error;

  let body: {
    host?: string;
    port?: number;
    secure?: boolean;
    user?: string;
    from?: string;
    pass?: string;
  };

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse("Dữ liệu không hợp lệ.");
  }

  const host = (body.host || "").trim();
  const port = Number(body.port);
  const secure = Boolean(body.secure);
  const user = (body.user || "").trim();
  const from = (body.from || "").trim() || user;
  const nextPass = (body.pass || "").trim();

  if (!host) return errorResponse("SMTP host không được để trống.");
  if (!port || Number.isNaN(port) || port < 1 || port > 65535) return errorResponse("SMTP port không hợp lệ.");
  if (!user) return errorResponse("SMTP user không được để trống.");
  if (!from || !isValidEmail(from)) return errorResponse("SMTP from không hợp lệ.");

  await dbConnect();

  const existingPassSetting = await AppSetting.findOne({ key: SMTP_PASS_KEY }).lean<{ value?: string } | null>();
  const existingPass = (existingPassSetting?.value || "").trim() || (process.env.SMTP_PASS || "").trim();
  const passToStore = nextPass || existingPass;

  if (!passToStore) return errorResponse("SMTP password không được để trống.");

  const updates: Array<{ key: string; value: string }> = [
    { key: SMTP_HOST_KEY, value: host },
    { key: SMTP_PORT_KEY, value: String(port) },
    { key: SMTP_SECURE_KEY, value: secure ? "true" : "false" },
    { key: SMTP_USER_KEY, value: user },
    { key: SMTP_FROM_KEY, value: from },
    { key: SMTP_PASS_KEY, value: passToStore },
  ];

  await Promise.all(
    updates.map((entry) =>
      AppSetting.findOneAndUpdate({ key: entry.key }, entry, { upsert: true, new: true, setDefaultsOnInsert: true })
    )
  );

  return jsonResponse({ ok: true, hasPassword: true });
}
