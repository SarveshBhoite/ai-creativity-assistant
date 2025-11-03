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
import { Loader2, Save, Download, Copy, RefreshCw } from "lucide-react"

export default function TextGeneration() {
  const { toast } = useToast()
  const [prompt, setPrompt] = useState("")
  const [model, setModel] = useState("mistral")
  const [generationType, setGenerationType] = useState("blog")
  const [temperature, setTemperature] = useState([0.7])
  const [maxLength, setMaxLength] = useState(500)
  const [generatedText, setGeneratedText] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleGenerate = async () => {
    if (!prompt) {
      toast({
        title: "Error",
        description: "Please enter a prompt to generate text.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedText("")

    try {
      const response = await fetch("/api/generate/text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          model,
          type: generationType,
          temperature: temperature[0],
          maxLength,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate text")
      }

      const data = await response.json()
      setGeneratedText(data.text)

      toast({
        title: "Success",
        description: "Text generated successfully!",
      })
    } catch (error) {
      console.error("Error generating text:", error)
      toast({
        title: "Error",
        description: "Failed to generate text. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!generatedText) {
      toast({
        title: "Error",
        description: "No text to save. Generate some text first.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch("/api/save/text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: generatedText,
          prompt,
          model,
          type: generationType,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to save text")
      }

      toast({
        title: "Success",
        description: "Text saved to your collection!",
      })
    } catch (error) {
      console.error("Error saving text:", error)
      toast({
        title: "Error",
        description: "Failed to save text. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopy = () => {
    if (!generatedText) {
      toast({
        title: "Error",
        description: "No text to copy. Generate some text first.",
        variant: "destructive",
      })
      return
    }

    navigator.clipboard.writeText(generatedText)
    toast({
      title: "Copied",
      description: "Text copied to clipboard!",
    })
  }

  const handleDownload = () => {
    if (!generatedText) {
      toast({
        title: "Error",
        description: "No text to download. Generate some text first.",
        variant: "destructive",
      })
      return
    }

    const blob = new Blob([generatedText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `generated-${generationType}-${new Date().toISOString().slice(0, 10)}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Downloaded",
      description: "Text downloaded successfully!",
    })
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Text Generation</h1>
          <p className="text-muted-foreground">
            Generate blogs, summaries, emails, and more using advanced language models.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Text Generation Settings</CardTitle>
              <CardDescription>Configure your text generation parameters.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="generation-type">Generation Type</Label>
                <Select value={generationType} onValueChange={setGenerationType}>
                  <SelectTrigger id="generation-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blog">Blog Post</SelectItem>
                    <SelectItem value="summary">Summary</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="story">Short Story</SelectItem>
                    <SelectItem value="social">Social Media Post</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">AI Model</Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger id="model">
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mistral">Mistral</SelectItem>
                    <SelectItem value="falcon">Falcon</SelectItem>
                    <SelectItem value="t5">T5</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="temperature">Temperature: {temperature[0].toFixed(1)}</Label>
                </div>
                <Slider
                  id="temperature"
                  min={0}
                  max={1}
                  step={0.1}
                  value={temperature}
                  onValueChange={setTemperature}
                />
                <p className="text-xs text-muted-foreground">
                  Lower values produce more predictable text, higher values more creative.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="max-length">Maximum Length: {maxLength} characters</Label>
                <Slider
                  id="max-length"
                  min={100}
                  max={2000}
                  step={100}
                  value={[maxLength]}
                  onValueChange={(value) => setMaxLength(value[0])}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prompt">Your Prompt</Label>
                <Textarea
                  id="prompt"
                  placeholder="Enter your prompt here..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={5}
                />
                <p className="text-xs text-muted-foreground">
                  Be specific about what you want to generate. Include tone, style, and key points.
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
                  "Generate Text"
                )}
              </Button>
            </CardFooter>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Generated Text</CardTitle>
              <CardDescription>Your AI-generated text will appear here.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="min-h-[300px] rounded-md border p-4">
                {isGenerating ? (
                  <div className="flex h-full items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : generatedText ? (
                  <div className="whitespace-pre-wrap">{generatedText}</div>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    Generated text will appear here
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <div className="flex space-x-2">
                <Button variant="outline" size="icon" onClick={handleCopy} disabled={!generatedText || isGenerating}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleDownload}
                  disabled={!generatedText || isGenerating}
                >
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={handleGenerate} disabled={isGenerating || !prompt}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
              <Button onClick={handleSave} disabled={!generatedText || isGenerating || isSaving} variant="default">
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
            </CardFooter>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

