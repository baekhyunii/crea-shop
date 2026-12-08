import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.REMOVEBG_API_KEY;
    if (!apiKey || apiKey === "your_api_key_here") {
      return NextResponse.json(
        { error: "Remove.bg API key not configured. Add REMOVEBG_API_KEY to .env.local" },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const imageFile = formData.get("image_file") as File | null;

    if (!imageFile) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const removeBgFormData = new FormData();
    removeBgFormData.append("image_file", imageFile);
    removeBgFormData.append("size", "auto");

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: { "X-Api-Key": apiKey },
      body: removeBgFormData,
      signal: AbortSignal.timeout(60000),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const message =
        errorBody?.errors?.[0]?.title ||
        errorBody?.errors?.[0]?.detail ||
        `remove.bg returned status ${response.status}`;

      const status =
        response.status === 402
          ? 402
          : response.status === 429
            ? 429
            : response.status === 403
              ? 403
              : 502;

      return NextResponse.json({ error: message }, { status });
    }

    const imageBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(imageBuffer).toString("base64");
    const dataUrl = `data:image/png;base64,${base64}`;

    return NextResponse.json({ dataUrl });
  } catch (error) {
    console.error("Remove.bg proxy error:", error);
    return NextResponse.json(
      { error: "Failed to process image. Please try again." },
      { status: 500 }
    );
  }
}
