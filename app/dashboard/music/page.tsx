"use client"

import { useState, useRef } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Save, Download, RefreshCw, Play, Pause, SkipBack } from "lucide-react"

export default function MusicGeneration() {
  const { toast } = useToast()
  const [prompt, setPrompt] = useState("")
  const [model, setModel] = useState("musicvae")
  const [duration, setDuration] = useState([30])
  const [tempo, setTempo] = useState([120])
  const [generatedMusic, setGeneratedMusic] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)

  const handleGenerate = async () => {
    if (!prompt) {
      toast({
        title: "Error",
        description: "Please enter a prompt to generate music.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedMusic(null)

    try {
      const response = await fetch("/api/generate/music", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          model,
          duration: duration[0],
          tempo: tempo[0],
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate music")
      }

      const data = await response.json()
      setGeneratedMusic(data.musicUrl)

      toast({
        title: "Success",
        description: "Music generated successfully!",
      })
    } catch (error) {
      console.error("Error generating music:", error)
      toast({
        title: "Error",
        description: "Failed to generate music. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!generatedMusic) {
      toast({
        title: "Error",
        description: "No music to save. Generate music first.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch("/api/save/music", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          musicUrl: generatedMusic,
          prompt,
          model,
          duration: duration[0],
          tempo: tempo[0],
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to save music")
      }

      toast({
        title: "Success",
        description: "Music saved to your collection!",
      })
    } catch (error) {
      console.error("Error saving music:", error)
      toast({
        title: "Error",
        description: "Failed to save music. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDownload = () => {
    if (!generatedMusic) {
      toast({
        title: "Error",
        description: "No music to download. Generate music first.",
        variant: "destructive",
      })
      return
    }

    const a = document.createElement("a")
    a.href = generatedMusic
    a.download = `generated-music-${new Date().toISOString().slice(0, 10)}.mp3`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    toast({
      title: "Downloaded",
      description: "Music downloaded successfully!",
    })
  }

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleRestart = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0
      if (!isPlaying) {
        audioRef.current.play()
        setIsPlaying(true)
      }
    }
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Music Generation</h1>
          <p className="text-muted-foreground">
            Compose original music pieces with Google Magenta's MusicVAE & MelodyRNN.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Music Generation Settings</CardTitle>
              <CardDescription>Configure your music generation parameters.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="prompt">Prompt</Label>
                <Textarea
                  id="prompt"
                  placeholder="Describe the music you want to generate..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Describe the style, mood, instruments, and other aspects of the music.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">AI Model</Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger id="model">
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="musicvae">MusicVAE</SelectItem>
                    <SelectItem value="melodyrnn">MelodyRNN</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  MusicVAE is better for complex compositions, MelodyRNN for simple melodies.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="duration">Duration: {duration[0]} seconds</Label>
                </div>
                <Slider id="duration" min={10} max={60} step={5} value={duration} onValueChange={setDuration} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="tempo">Tempo: {tempo[0]} BPM</Label>
                </div>
                <Slider id="tempo" min={60} max={180} step={5} value={tempo} onValueChange={setTempo} />
                <p className="text-xs text-muted-foreground">BPM (Beats Per Minute) controls the speed of the music.</p>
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
                  "Generate Music"
                )}
              </Button>
            </CardFooter>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Generated Music</CardTitle>
              <CardDescription>Your AI-generated music will appear here.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex min-h-[200px] flex-col items-center justify-center rounded-md border p-4">
                {isGenerating ? (
                  <div className="flex flex-col items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">Composing your music...</p>
                  </div>
                ) : generatedMusic ? (
                  <div className="w-full">
                    <audio
                      ref={audioRef}
                      src={generatedMusic}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => setIsPlaying(false)}
                      className="hidden"
                    />
                    <div className="flex flex-col items-center space-y-4">
                      <div className="h-32 w-32 rounded-full bg-primary/10 p-2">
                        <div className="flex h-full w-full items-center justify-center rounded-full bg-primary/20">
                          <div className={`h-16 w-16 rounded-full bg-primary ${isPlaying ? "animate-pulse" : ""}`} />
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="icon" onClick={handleRestart} disabled={!generatedMusic}>
                          <SkipBack className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="default"
                          size="icon"
                          className="h-10 w-10 rounded-full"
                          onClick={togglePlayPause}
                          disabled={!generatedMusic}
                        >
                          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                      </div>
                      <p className="text-sm font-medium">
                        {model === "musicvae" ? "MusicVAE" : "MelodyRNN"} • {duration[0]} seconds • {tempo[0]} BPM
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <p>Generated music will appear here</p>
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
                <Button variant="outline" onClick={handleDownload} disabled={!generatedMusic || isGenerating}>
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
                <Button onClick={handleSave} disabled={!generatedMusic || isGenerating || isSaving}>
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

