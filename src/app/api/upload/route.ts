import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, access } from "fs/promises";
import path from "path";
import { getSession } from "@/lib/utils";

const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "image/gif",
  "image/bmp",
];

// Also allow these browser-specific variants
const ALLOWED_TYPE_PREFIXES = ["image/"];

const MAX_SIZE = 15 * 1024 * 1024; // 15MB

function isAllowedType(mimeType: string): boolean {
  if (ALLOWED_TYPES.includes(mimeType)) return true;
  return ALLOWED_TYPE_PREFIXES.some((prefix) => mimeType.startsWith(prefix));
}

function extToSafeExt(filename: string): string {
  const parts = filename.split(".");
  if (parts.length < 2) return "png";
  const raw = parts.pop() ?? "png";
  return raw.replace(/[^a-zA-Z0-9]/g, "").slice(0, 5) || "png";
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized — please log in first" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid request — expected file upload (multipart/form-data)" },
      { status: 400 }
    );
  }

  const file = formData.get("file") as File | null;
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file provided. Use field name 'file'." }, { status: 400 });
  }

  // Check file type — both exact and prefix match
  if (!isAllowedType(file.type)) {
    return NextResponse.json(
      {
        error: `File type "${file.type || "unknown"}" not allowed. Accepted: PNG, JPEG, WebP, SVG, GIF, BMP`,
      },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: `File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum is ${MAX_SIZE / 1024 / 1024}MB.` },
      { status: 400 }
    );
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "File is empty" }, { status: 400 });
  }

  let buffer: Buffer;
  try {
    const bytes = await file.arrayBuffer();
    buffer = Buffer.from(bytes);
  } catch {
    return NextResponse.json({ error: "Failed to read file data" }, { status: 400 });
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");

  try {
    await access(uploadDir);
  } catch {
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (err) {
      console.error("Failed to create uploads directory:", err);
      return NextResponse.json(
        { error: "Server storage not available. Contact administrator." },
        { status: 500 }
      );
    }
  }

  const safeExt = extToSafeExt(file.name);
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${safeExt}`;
  const filepath = path.join(uploadDir, filename);

  try {
    await writeFile(filepath, buffer);
  } catch (err) {
    console.error("Upload write error:", err);
    return NextResponse.json(
      { error: "Failed to save file. Check server permissions." },
      { status: 500 }
    );
  }

  const url = `/uploads/${filename}`;
  return NextResponse.json({ url, filename });
}
