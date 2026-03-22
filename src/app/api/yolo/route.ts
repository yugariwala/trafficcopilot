import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const response = await fetch("http://localhost:8000/detect", {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({
      detected: false,
      confidence: 0,
      error: "YOLO server offline",
      trigger_incident: false,
    });
  }
}

export async function GET() {
  try {
    const response = await fetch("http://localhost:8000/health");
    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ status: "offline", ready: false });
  }
}
