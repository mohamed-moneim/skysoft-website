import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { storeImage } from "@/lib/storage";

export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel's request limit is 4.5 MB; the browser shrinks bigger photos first
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Only JPG, PNG, WebP, GIF or AVIF images are allowed" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image must be 4 MB or smaller" }, { status: 400 });

  try {
    const { url, bytes } = await storeImage(Buffer.from(await file.arrayBuffer()), file.type, file.name);
    return NextResponse.json({ url, originalBytes: file.size, bytes });
  } catch (e) {
    console.error("Image upload failed", e);
    return NextResponse.json({ error: "Could not process this image. Try a JPG or PNG." }, { status: 400 });
  }
}
