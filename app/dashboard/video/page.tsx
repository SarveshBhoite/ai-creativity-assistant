"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Save, Download, RefreshCw, Play, Pause } from "lucide-react"

export default function VideoGeneration() {
  const { toast } = useToast()
  const [prompt, setPrompt] = useState("")
  const [duration, setDuration] = useState([3])
  const [resolution, setResolution] = useState("480p")
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  const handleGenerate = async () => {
    if (!prompt) {
      toast({
        title: "Error",
        description: "Please enter a prompt to generate a video.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedVideo(null)

    try {
      const response = await fetch("/api/generate/video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          duration: duration[0],
          resolution,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate video")
      }

      const data = await response.json()
      setGeneratedVideo(data.videoUrl)

      toast({
        title: "Success",
        description: "Video generated successfully!",
      })
    } catch (error) {
      console.error("Error generating video:", error)
      toast({
        title: "Error",
        description: "Failed to generate video. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!generatedVideo) {
      toast({
        title: "Error",
        description: "No video to save. Generate a video first.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch("/api/save/video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          videoUrl: generatedVideo,
          prompt,
          duration: duration[0],
          resolution,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to save video")
      }

      toast({
        title: "Success",
        description: "Video saved to your collection!",
      })
    } catch (error) {
      console.error("Error saving video:", error)
      toast({
        title: "Error",
        description: "Failed to save video. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDownload = () => {
    if (!generatedVideo) {
      toast({
        title: "Error",
        description: "No video to download. Generate a video first.",
        variant: "destructive",
      })
      return
    }

    const a = document.createElement("a")
    a.href = generatedVideo
    a.download = `generated-video-${new Date().toISOString().slice(0, 10)}.mp4`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    toast({
      title: "Downloaded",
      description: "Video downloaded successfully!",
    })
  }

  const togglePlayPause = () => {
    const videoElement = document.getElementById("generated-video") as HTMLVideoElement
    if (videoElement) {
      if (isPlaying) {
        videoElement.pause()
      } else {
        videoElement.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Video Generation</h1>
          <p className="text-muted-foreground">
            Transform your ideas into short videos with Hugging Face Video Diffusion.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Video Generation Settings</CardTitle>
              <CardDescription>Configure your video generation parameters.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="prompt">Prompt</Label>
                <Textarea
                  id="prompt"
                  placeholder="Describe the video you want to generate..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Be detailed and specific about what you want to see in the video.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="duration">Duration: {duration[0]} seconds</Label>
                </div>
                <Slider id="duration" min={1} max={10} step={1} value={duration} onValueChange={setDuration} />
                <p className="text-xs text-muted-foreground">Longer videos take more time to generate.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resolution">Resolution</Label>
                <Select value={resolution} onValueChange={setResolution}>
                  <SelectTrigger id="resolution">
                    <SelectValue placeholder="Select resolution" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="360p">360p</SelectItem>
                    <SelectItem value="480p">480p</SelectItem>
                    <SelectItem value="720p">720p</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Higher resolutions produce better quality but take longer to generate.
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleGenerate} disabled={isGenerating} className="w-full">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate Video"
                )}
              </Button>
            </CardFooter>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Generated Video</CardTitle>
              <CardDescription>Your AI-generated video will appear here.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex min-h-[300px] items-center justify-center rounded-md border p-4">
                {isGenerating ? (
                  <div className="flex flex-col items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">Generating your video...</p>
                  </div>
                ) : generatedVideo ? (
                  <div className="relative w-full">
                    <video
                      id="generated-video"
                      src={generatedVideo}
                      className="w-full rounded-md"
                      controls={false}
                      loop
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-background/80 backdrop-blur-sm"
                      onClick={togglePlayPause}
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <p>Generated video will appear here</p>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={handleGenerate} disabled={isGenerating || !prompt}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Regenerate
              </Button>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={handleDownload} disabled={!generatedVideo || isGenerating}>
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
                <Button onClick={handleSave} disabled={!generatedVideo || isGenerating || isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save
                    </>
                  )}
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

