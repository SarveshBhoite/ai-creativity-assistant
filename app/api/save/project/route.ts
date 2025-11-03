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

    const { name, elements } = await request.json()

    if (!name || !elements || !elements.length) {
      return NextResponse.json({ error: "Project name and elements are required" }, { status: 400 })
    }

    // Save the project to the database
    const result = await db.collection("multimodal_projects").insertOne({
      userId,
      name,
      elements,
      createdAt: new Date(),
    })

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
    })
  } catch (error) {
    console.error("Save project error:", error)
    return NextResponse.json({ error: "Failed to save project" }, { status: 500 })
  }
}

