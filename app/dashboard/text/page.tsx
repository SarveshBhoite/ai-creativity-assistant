"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Save, Download, Copy, RefreshCw } from "lucide-react"

export default function GeminiTextGenerator() {
  const { toast } = useToast()
  const [prompt, setPrompt] = useState("")
  const [temperature, setTemperature] = useState([0.7])
  const [maxLength, setMaxLength] = useState(500)
  const [generatedText, setGeneratedText] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // 🔹 Handle Gemini Text Generation (Non-Streaming Fix)
  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Error",
        description: "Please enter a prompt before generating.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setGeneratedText("")

    try {
      const response = await fetch("/api/generate/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          temperature: temperature[0],
          maxLength,
        }),
      })

      if (!response.ok) {
        // Read the error message if the status is not 200/OK
        const errorData = await response.json().catch(() => ({ error: "Unknown API Error" }))
        throw new Error(errorData.error || "Failed to generate text.")
      }

      // 💡 FIX 2: Correctly read the JSON body for non-streaming response
      const data = await response.json() 

      if (data && data.text) {
        setGeneratedText(data.text)
      } else {
        // This handles the {"text": ""} scenario if the model returned nothing
        throw new Error("Received empty text from the API.") 
      }

      toast({
        title: "Success",
        description: "Text generated successfully!",
      })
    } catch (error) {
      console.error("Gemini generation error:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate text. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  // 🔹 Save Text
  const handleSave = async () => {
    if (!generatedText) {
      toast({
        title: "Error",
        description: "No text to save yet.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch("/api/save/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: generatedText, prompt }),
      })

      if (!response.ok) throw new Error("Save failed")

      toast({
        title: "Saved",
        description: "Text saved successfully!",
      })
    } catch (error) {
      console.error("Error saving:", error)
      toast({
        title: "Error",
        description: "Could not save text. Try again later.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // 🔹 Copy Text
  const handleCopy = () => {
    if (!generatedText) return
    navigator.clipboard.writeText(generatedText)
    toast({ title: "Copied", description: "Text copied to clipboard!" })
  }

  // 🔹 Download Text
  const handleDownload = () => {
    if (!generatedText) return
    const blob = new Blob([generatedText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `gemini-output-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast({ title: "Downloaded", description: "Text file downloaded!" })
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gemini Text Generator</h1>
          <p className="text-muted-foreground">
            Generate blogs, summaries, or creative writing using Google Gemini models.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Left Side - Input Settings */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Prompt Settings</CardTitle>
              <CardDescription>Configure the text generation behavior.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Temperature: {temperature[0].toFixed(1)}</Label>
                <Slider min={0} max={1} step={0.1} value={temperature} onValueChange={setTemperature} />
                <p className="text-xs text-muted-foreground">
                  Lower = focused results, Higher = more creative results.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Max Output Length: {maxLength} tokens</Label>
                <Slider
                  min={100}
                  max={2000}
                  step={100}
                  value={[maxLength]}
                  onValueChange={(value) => setMaxLength(value[0])}
                />
              </div>

              <div className="space-y-2">
                <Label>Your Prompt</Label>
                <Textarea
                  placeholder="Write what you want Gemini to generate..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={5}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleGenerate} disabled={isGenerating} className="w-full">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...
                  </>
                ) : (
                  "Generate with Gemini"
                )}
              </Button>
            </CardFooter>
          </Card>

          {/* Right Side - Generated Output */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Generated Text</CardTitle>
              <CardDescription>Output generated by Gemini model.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="min-h-[300px] rounded-md border p-4 bg-muted/30 overflow-y-auto">
                {isGenerating ? (
                  <div className="flex h-full items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : generatedText ? (
                  <div className="whitespace-pre-wrap">{generatedText}</div>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    Output will appear here.
                  </div>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex justify-between">
              <div className="flex space-x-2">
                <Button variant="outline" size="icon" onClick={handleCopy} disabled={!generatedText}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={handleDownload} disabled={!generatedText}>
                  <Download className="h-4 w-4" />
                </Button>
                {/* Re-run generation uses the same logic */}
                <Button variant="outline" size="icon" onClick={handleGenerate} disabled={isGenerating || !prompt}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
              <Button onClick={handleSave} disabled={!generatedText || isGenerating || isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" /> Save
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