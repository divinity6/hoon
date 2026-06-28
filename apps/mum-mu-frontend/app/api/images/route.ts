import { listUploadedImages } from "@hoon/aws";
import { NextResponse } from "next/server";

export async function GET() {
  const images = await listUploadedImages();
  return NextResponse.json(images);
}
