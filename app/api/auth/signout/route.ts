import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getDb } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function POST() {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("session")

    if (sessionCookie) {
      const sessionId = sessionCookie.value

      // Delete the session from the database
      const db = await getDb()
      await db.collection("sessions").deleteOne({
        _id: new ObjectId(sessionId),
      })

      // Delete the cookie
      await cookies().delete("session")
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Sign out error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

