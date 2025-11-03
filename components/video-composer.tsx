"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Download, Share2, Play, Pause } from "lucide-react"

type ProjectElement = {
  id: string
  type: "text" | "image" | "music"
  content: string
  prompt?: string
}

type VideoComposerProps = {
  projectElements: ProjectElement[]
  onVideoGenerated: (videoUrl: string) => void
}

export function VideoComposer({ projectElements, onVideoGenerated }: VideoComposerProps) {
  const { toast } = useToast()
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null)
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null)
  const [selectedMusicId, setSelectedMusicId] = useState<string | null>(null)
  const [textPosition, setTextPosition] = useState("bottom") // top, middle, bottom
  const [textSize, setTextSize] = useState([16])
  const [textColor, setTextColor] = useState("#ffffff")
  const [addTextShadow, setAddTextShadow] = useState(true)
  const [duration, setDuration] = useState([10])
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const textElements = projectElements.filter((el) => el.type === "text")
  const imageElements = projectElements.filter((el) => el.type === "image")
  const musicElements = projectElements.filter((el) => el.type === "music")

  const handleGenerateVideo = async () => {
    if (!selectedImageId) {
      toast({
        title: "Missing Image",
        description: "Please select an image for your video.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedVideoUrl(null)

    try {
      const response = await fetch("/api/compose/video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          textId: selectedTextId,
          imageId: selectedImageId,
          musicId: selectedMusicId,
          textPosition,
          textSize: textSize[0],
          textColor,
          textShadow: addTextShadow,
          duration: duration[0],
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate video")
      }

      const data = await response.json()
      setGeneratedVideoUrl(data.videoUrl)
      onVideoGenerated(data.videoUrl)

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

  const handleDownload = () => {
    if (!generatedVideoUrl) {
      toast({
        title: "Error",
        description: "No video to download. Generate a video first.",
        variant: "destructive",
      })
      return
    }

    const a = document.createElement("a")
    a.href = generatedVideoUrl
    a.download = `composed-video-${new Date().toISOString().slice(0, 10)}.mp4`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    toast({
      title: "Downloaded",
      description: "Video downloaded successfully!",
    })
  }

  const handleShare = async () => {
    if (!generatedVideoUrl) {
      toast({
        title: "Error",
        description: "No video to share. Generate a video first.",
        variant: "destructive",
      })
      return
    }

    try {
      if (navigator.share) {
        await navigator.share({
          title: "My AI-Generated Video",
          text: "Check out this video I created with AI!",
          url: generatedVideoUrl,
        })

        toast({
          title: "Shared",
          description: "Video shared successfully!",
        })
      } else {
        // Fallback for browsers that don't support the Web Share API
        await navigator.clipboard.writeText(generatedVideoUrl)

        toast({
          title: "Link Copied",
          description: "Video link copied to clipboard!",
        })
      }
    } catch (error) {
      console.error("Error sharing video:", error)
      toast({
        title: "Error",
        description: "Failed to share video. Please try again.",
        variant: "destructive",
      })
    }
  }

  const togglePlayPause = () => {
    const videoElement = document.getElementById("composed-video") as HTMLVideoElement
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
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Video Composition</CardTitle>
        <CardDescription>Combine your AI-generated text, images, and music into a video.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Text (Optional)</Label>
              <Select value={selectedTextId || ""} onValueChange={(value) => setSelectedTextId(value || null)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose text to overlay" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {textElements.map((element) => (
                    <SelectItem key={element.id} value={element.id}>
                      {element.content.substring(0, 30)}...
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Select Image (Required)</Label>
              <Select value={selectedImageId || ""} onValueChange={(value) => setSelectedImageId(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose background image" />
                </SelectTrigger>
                <SelectContent>
                  {imageElements.map((element) => (
                    <SelectItem key={element.id} value={element.id}>
                      {element.prompt?.substring(0, 30) || "Image"}...
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Select Music (Optional)</Label>
              <Select value={selectedMusicId || ""} onValueChange={(value) => setSelectedMusicId(value || null)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose background music" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {musicElements.map((element) => (
                    <SelectItem key={element.id} value={element.id}>
                      {element.prompt?.substring(0, 30) || "Music"}...
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Text Position</Label>
              <Select value={textPosition} onValueChange={setTextPosition} disabled={!selectedTextId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose text position" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="top">Top</SelectItem>
                  <SelectItem value="middle">Middle</SelectItem>
                  <SelectItem value="bottom">Bottom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="text-size">Text Size: {textSize[0]}px</Label>
              </div>
              <Slider
                id="text-size"
                min={12}
                max={48}
                step={2}
                value={textSize}
                onValueChange={setTextSize}
                disabled={!selectedTextId}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="text-color">Text Color</Label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  id="text-color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  disabled={!selectedTextId}
                  className="h-10 w-10 cursor-pointer rounded-md border-0"
                />
                <span className="text-sm">{textColor}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="text-shadow"
                checked={addTextShadow}
                onCheckedChange={setAddTextShadow}
                disabled={!selectedTextId}
              />
              <Label htmlFor="text-shadow">Add text shadow for better visibility</Label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="duration">Duration: {duration[0]} seconds</Label>
              </div>
              <Slider id="duration" min={5} max={30} step={1} value={duration} onValueChange={setDuration} />
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <div className="flex min-h-[300px] items-center justify-center rounded-md border p-4">
              {isGenerating ? (
                <div className="flex flex-col items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">Generating your video...</p>
                </div>
              ) : generatedVideoUrl ? (
                <div className="relative w-full">
                  <video
                    id="composed-video"
                    src={generatedVideoUrl}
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
                  <p>Your composed video will appear here</p>
                </div>
              )}
            </div>

            <div className="flex flex-col space-y-2">
              <Button onClick={handleGenerateVideo} disabled={isGenerating || !selectedImageId} className="w-full">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Video...
                  </>
                ) : (
                  "Generate Video"
                )}
              </Button>

              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleDownload}
                  disabled={!generatedVideoUrl || isGenerating}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleShare}
                  disabled={!generatedVideoUrl || isGenerating}
                >
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

