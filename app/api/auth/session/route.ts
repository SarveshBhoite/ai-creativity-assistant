import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getDb } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function GET() {
  try {
    const cookieStore = await cookies()  // ✅ Await cookies()
    const sessionCookie = cookieStore.get("session")

    if (!sessionCookie) {
      return NextResponse.json({ user: null }, { status: 200 })
    }

    const sessionId = sessionCookie.value

    if (!ObjectId.isValid(sessionId)) {  // ✅ Prevents invalid ObjectId errors
      return NextResponse.json({ user: null }, { status: 200 })
    }

    const db = await getDb()
    const session = await db.collection("sessions").findOne({
      _id: new ObjectId(sessionId),
      expires: { $gt: new Date() },  // ✅ Ensures session is not expired
    })

    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 })
    }

    const user = await db.collection("users").findOne({
      _id: new ObjectId(session.userId),
    })

    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 })
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    })
  } catch (error) {
    console.error("Session error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
