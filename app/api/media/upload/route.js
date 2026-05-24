import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req) {
  try {
    const data = await req.formData();
    const file = data.get("file");
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Determine resource type based on MIME type
    let resourceType = "auto";
    if (file.type === "application/pdf") {
      resourceType = "raw";
    } else if (file.type.startsWith("video/")) {
      resourceType = "video";
    } else if (file.type.startsWith("image/")) {
      resourceType = "image";
    }

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { resource_type: resourceType, folder: "uni-social-posts" },
          (err, res) => {
            if (err) reject(err);
            else resolve(res);
          },
        )
        .end(buffer);
    });

    return NextResponse.json({
      url: result.secure_url,
      type: result.resource_type === "raw" ? "pdf" : result.resource_type,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
