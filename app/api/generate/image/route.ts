import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { generateImage } from "@/lib/huggingface" // ✅ Make sure this path is correct

export async function POST(request: Request) {
  try {
    // ✅ Check authentication
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("session")

    if (!sessionCookie) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    // ✅ Get body params
    const { prompt, negative_prompt, width, height, steps } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    // ✅ Call Hugging Face Stable Diffusion API
    const imageBase64 = await generateImage(prompt, {
      negative_prompt,
      width,
      height,
      num_inference_steps: steps || 30,
    })

    // ✅ Return base64 image as data URL
    return NextResponse.json({ imageUrl: imageBase64 })
  } catch (error) {
    console.error("Image generation error:", error)
    return NextResponse.json({ error: "Failed to generate image" }, { status: 500 })
  }
}
