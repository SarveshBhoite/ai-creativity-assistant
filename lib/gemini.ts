import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

// ✅ Generate text using Gemini
export async function generateGeminiText(
  prompt: string,
  options?: {
    temperature?: number
    maxOutputTokens?: number
  }
) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }) // or "gemini-1.5-pro"

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxOutputTokens ?? 512,
      },
    })

    // ✅ Await the response properly
    const response = await result.response
    const text = response.text()

    return text.trim()
  } catch (error) {
    console.error("Gemini text generation error:", error)
    throw error
  }
}
