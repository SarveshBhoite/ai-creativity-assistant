import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { generateGeminiText } from "@/lib/gemini"

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("session")

    if (!sessionCookie) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { prompt, temperature, maxLength } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    // ✅ Use Gemini for text generation
    const generatedText = await generateGeminiText(prompt, {
      temperature: temperature || 0.7,
      maxOutputTokens: Math.min(maxLength || 500, 2048),
    })

    return NextResponse.json({ text: generatedText })
  } catch (error: any) {
    console.error("Text generation error:", error)
    return NextResponse.json({ error: error.message || "Failed to generate text" }, { status: 500 })
  }
}
