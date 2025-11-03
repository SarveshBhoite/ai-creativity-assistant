import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getDb } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function POST(request: Request) {
  try {
    // Check authentication
    const cookieStore = cookies()
    const sessionCookie = cookieStore.get("session")

    if (!sessionCookie) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const sessionId = sessionCookie.value

    const db = await getDb()
    const session = await db.collection("sessions").findOne({
      _id: new ObjectId(sessionId),
      expires: { $gt: new Date() },
    })

    if (!session) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 })
    }

    const userId = session.userId

    const { imageUrl, prompt, negative_prompt, width, height, steps } = await request.json()

    if (!imageUrl) {
      return NextResponse.json({ error: "Image URL is required" }, { status: 400 })
    }

    // Save the image to the database
    const result = await db.collection("image_creations").insertOne({
      userId,
      imageUrl,
      prompt,
      negative_prompt,
      width,
      height,
      steps,
      createdAt: new Date(),
    })

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
    })
  } catch (error) {
    console.error("Save image error:", error)
    return NextResponse.json({ error: "Failed to save image" }, { status: 500 })
  }
}

