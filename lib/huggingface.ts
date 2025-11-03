// This is a utility file for interacting with the Hugging Face Inference API

const HUGGING_FACE_API_URL = "https://api-inference.huggingface.co/models"
const HUGGING_FACE_API_KEY = process.env.HUGGING_FACE_API_KEY

// Map of model types to their Hugging Face model IDs
const MODELS = {
  text: {
    mistral: "mistralai/Mistral-7B-Instruct-v0.2",
    falcon: "tiiuae/falcon-7b-instruct",
    t5: "google/flan-t5-xxl",
  },
  image: {
    stable_diffusion: "stabilityai/stable-diffusion-2",
  },
  video: {
    video_diffusion: "damo-vilab/text-to-video-ms-1.7b",
  },
}

// Function to generate text using Hugging Face models
export async function generateText(
  prompt: string,
  modelType: "mistral" | "falcon" | "t5",
  options?: {
    temperature?: number
    max_length?: number
  },
) {
  const modelId = MODELS.text[modelType]

  try {
    const response = await fetch(`${HUGGING_FACE_API_URL}/${modelId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          temperature: options?.temperature || 0.7,
          max_length: options?.max_length || 500,
          return_full_text: false,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.statusText}`)
    }

    const data = await response.json()
    return data[0].generated_text
  } catch (error) {
    console.error("Error generating text:", error)
    throw error
  }
}

// Function to generate images using Stable Diffusion
export async function generateImage(
  prompt: string,
  options?: {
    negative_prompt?: string
    width?: number
    height?: number
    num_inference_steps?: number
  },
) {
  const modelId = MODELS.image.stable_diffusion

  try {
    const response = await fetch(`${HUGGING_FACE_API_URL}/${modelId}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          negative_prompt: options?.negative_prompt || "",
          width: options?.width || 512,
          height: options?.height || 512,
          num_inference_steps: options?.num_inference_steps || 30,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.statusText}`)
    }

    // The API returns a binary image
    const blob = await response.blob()

    // In a real app, you would upload this to storage and return the URL
    // For demo purposes, we'll convert to a data URL
    const reader = new FileReader()
    return new Promise<string>((resolve, reject) => {
      reader.onloadend = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch (error) {
    console.error("Error generating image:", error)
    throw error
  }
}

// Function to generate videos using Hugging Face Video Diffusion
export async function generateVideo(
  prompt: string,
  options?: {
    duration?: number
    resolution?: string
  },
) {
  const modelId = MODELS.video.video_diffusion

  try {
    const response = await fetch(`${HUGGING_FACE_API_URL}/${modelId}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HUGGING_FACE_API_KEY}`,
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          num_frames: (options?.duration || 3) * 8, // 8 frames per second
          resolution: options?.resolution || "480p",
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.statusText}`)
    }

    // The API returns a binary video
    const blob = await response.blob()

    // In a real app, you would upload this to storage and return the URL
    // For demo purposes, we'll convert to a data URL
    const reader = new FileReader()
    return new Promise<string>((resolve, reject) => {
      reader.onloadend = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch (error) {
    console.error("Error generating video:", error)
    throw error
  }
}

