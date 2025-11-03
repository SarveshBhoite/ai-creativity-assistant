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

    const { musicUrl, prompt, model, duration, tempo } = await request.json()

    if (!musicUrl) {
      return NextResponse.json({ error: "Music URL is required" }, { status: 400 })
    }

    // Save the music to the database
    const result = await db.collection("music_creations").insertOne({
      userId,
      musicUrl,
      prompt,
      model,
      duration,
      tempo,
      createdAt: new Date(),
    })

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
    })
  } catch (error) {
    console.error("Save music error:", error)
    return NextResponse.json({ error: "Failed to save music" }, { status: 500 })
  }
}

