import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { generateText } from "@/lib/huggingface"

export async function POST(request: Request) {
  try {
    const cookieStore = cookies()
    const sessionCookie = cookieStore.get("session")

    if (!sessionCookie) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { prompt, model, type, temperature, maxLength } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    // ✅ Call the real Hugging Face API
    const text = await generateText(prompt, model || "mistralai/Mixtral-8x7B", {
      temperature: temperature || 0.7,
      max_length: maxLength || 500,
    })

    // ✅ Fallback in case the API fails
    const generatedText =
      text?.trim() ||
      `Generated text about ${prompt}. (Fallback placeholder because the API returned no response.)`

    return NextResponse.json({ text: generatedText })
  } catch (error: any) {
    console.error("Text generation error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to generate text" },
      { status: 500 }
    )
  }
}
