import { getPresignedUploadUrl } from "@hoon/aws";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { filename, contentType } = await req.json();

  if (!filename || !contentType) {
    return NextResponse.json({ error: "filename, contentType은 필수입니다." }, { status: 400 });
  }

  const ext = filename.split(".").pop();
  const key = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { presignedUrl, cdnUrl } = await getPresignedUploadUrl(key, contentType);

  return NextResponse.json({ presignedUrl, cdnUrl, key });
}
