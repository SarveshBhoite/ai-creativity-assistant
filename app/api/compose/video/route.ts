import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { ObjectId } from "mongodb";
import { composeVideo } from "@/lib/ffmpeg";

export async function POST(request: Request) {
  try {
    //  Correct fix: Await cookies() before using it
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session");

    if (!sessionCookie) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const sessionId = sessionCookie.value;

    const db = await getDb();
    const session = await db.collection("sessions").findOne({
      _id: ObjectId.isValid(sessionId) ? new ObjectId(sessionId) : null,
      expires: { $gt: new Date() },
    });

    if (!session) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const userId = session.userId;

    const { textId, imageId, musicId, textPosition, textSize, textColor, textShadow, duration } = await request.json();

    if (!imageId) {
      return NextResponse.json({ error: "Image is required for video composition" }, { status: 400 });
    }

    let textContent = null;
    let imageUrl = null;
    let musicUrl = null;

    if (textId && ObjectId.isValid(textId)) {
      const textElement = await db.collection("text_creations").findOne({
        _id: new ObjectId(textId),
        userId,
      });

      if (textElement) {
        textContent = textElement.text;
      }
    }

    if (!ObjectId.isValid(imageId)) {
      return NextResponse.json({ error: "Invalid imageId" }, { status: 400 });
    }

    const imageElement = await db.collection("image_creations").findOne({
      _id: new ObjectId(imageId),
      userId,
    });

    if (!imageElement) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    imageUrl = imageElement.imageUrl;

    if (musicId && ObjectId.isValid(musicId)) {
      const musicElement = await db.collection("music_creations").findOne({
        _id: new ObjectId(musicId),
        userId,
      });

      if (musicElement) {
        musicUrl = musicElement.musicUrl;
      }
    }

    // Compose the video using FFmpeg
    const videoUrl = await composeVideo({
      textContent,
      imageUrl,
      musicUrl,
      textPosition,
      textSize,
      textColor,
      textShadow,
      duration,
      userId: userId.toString(),
    });

    // Save the video to the database
    const result = await db.collection("video_creations").insertOne({
      userId,
      videoUrl,
      textId: textId ? new ObjectId(textId) : null,
      imageId: new ObjectId(imageId),
      musicId: musicId ? new ObjectId(musicId) : null,
      textPosition,
      textSize,
      textColor,
      textShadow,
      duration,
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      videoUrl,
      id: result.insertedId.toString(),
    });
  } catch (error) {
    console.error("Video composition error:", error);
    return NextResponse.json({ error: "Failed to compose video" }, { status: 500 });
  }
}
