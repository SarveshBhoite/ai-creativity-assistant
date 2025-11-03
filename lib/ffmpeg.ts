import { promises as fs } from "fs"
import path from "path"
import os from "os"

type VideoCompositionOptions = {
  textContent: string | null
  imageUrl: string
  musicUrl: string | null
  textPosition: string
  textSize: number
  textColor: string
  textShadow: boolean
  duration: number
  userId: string
}

export async function composeVideo(options: VideoCompositionOptions): Promise<string> {
  const { textContent, imageUrl, musicUrl, textPosition, textSize, textColor, textShadow, duration, userId } = options

  // Create temporary directory
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "video-composition-"))

  try {
    // Download image
    const imagePath = path.join(tempDir, "image.jpg")
    await downloadFile(imageUrl, imagePath)

    // Download music if provided
    let musicPath = null
    if (musicUrl) {
      musicPath = path.join(tempDir, "music.mp3")
      await downloadFile(musicUrl, musicPath)
    }

    // Create text file if provided
    let textPath = null
    if (textContent) {
      textPath = path.join(tempDir, "text.txt")
      // Limit text to a reasonable length and clean it up
      const cleanedText = textContent.substring(0, 500).replace(/\n/g, " ").replace(/"/g, '\\"')
      await fs.writeFile(textPath, cleanedText)
    }

    // Output video path
    const outputPath = path.join(tempDir, "output.mp4")

    // Build FFmpeg command
    const ffmpegArgs = [
      // Input image (loop for duration)
      "-loop",
      "1",
      "-i",
      imagePath,
      "-t",
      duration.toString(),
    ]

    // Add music if provided
    if (musicPath) {
      ffmpegArgs.push("-i", musicPath)
    }

    // Video codec and quality settings
    ffmpegArgs.push("-c:v", "libx264", "-tune", "stillimage", "-crf", "23", "-pix_fmt", "yuv420p")

    // Add text overlay if provided
    if (textPath) {
      // Read text content
      const text = await fs.readFile(textPath, "utf-8")

      // Determine text position
      let yPosition
      switch (textPosition) {
        case "top":
          yPosition = "h*0.1"
          break
        case "middle":
          yPosition = "h*0.5"
          break
        case "bottom":
        default:
          yPosition = "h*0.9"
          break
      }

      // Add text shadow if enabled
      const shadowFilter = textShadow ? `:shadowcolor=black:shadowx=2:shadowy=2` : ""

      // Add drawtext filter
      ffmpegArgs.push(
        "-vf",
        `drawtext=fontfile=/path/to/font.ttf:textfile=${textPath}:fontsize=${textSize}:fontcolor=${textColor}${shadowFilter}:x=(w-text_w)/2:y=${yPosition}:line_spacing=10`,
      )
    }

    // Audio settings if music is provided
    if (musicPath) {
      ffmpegArgs.push("-c:a", "aac", "-shortest")
    }

    // Output file
    ffmpegArgs.push(outputPath)

    // Execute FFmpeg command
    await executeFFmpeg(ffmpegArgs)

    // Read the output file
    const videoBuffer = await fs.readFile(outputPath)

    // In a real application, you would upload this to a storage service
    // For demo purposes, we'll simulate a URL
    const videoUrl = `/api/videos/${userId}/${Date.now()}.mp4`

    // In a real application, you would store the video in a database or file system
    // For demo purposes, we'll return a simulated URL
    return videoUrl
  } finally {
    // Clean up temporary files
    try {
      await fs.rm(tempDir, { recursive: true, force: true })
    } catch (error) {
      console.error("Error cleaning up temporary files:", error)
    }
  }
}

async function downloadFile(url: string, outputPath: string): Promise<void> {
  // For demo purposes, we'll simulate downloading the file
  // In a real application, you would download the file from the URL

  // Simulate file download
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Write a placeholder file
  await fs.writeFile(outputPath, "Placeholder file content")
}

function executeFFmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    // For demo purposes, we'll simulate executing FFmpeg
    // In a real application, you would spawn the FFmpeg process

    // Simulate FFmpeg execution
    setTimeout(() => {
      resolve()
    }, 2000)

    // Real implementation would look like this:
    /*
    const ffmpeg = spawn("ffmpeg", args)
    
    ffmpeg.on("close", (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`FFmpeg exited with code ${code}`))
      }
    })
    
    ffmpeg.on("error", (err) => {
      reject(err)
    })
    */
  })
}

