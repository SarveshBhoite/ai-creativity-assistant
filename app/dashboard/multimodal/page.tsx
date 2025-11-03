"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Save, Plus, Trash2, TextIcon, ImageIcon, MusicIcon, ArrowRight, VideoIcon } from "lucide-react"
import { VideoComposer } from "@/components/video-composer"

type ProjectElement = {
  id: string
  type: "text" | "image" | "music" | "video"
  content: string
  prompt?: string
}

export default function MultimodalProject() {
  const { toast } = useToast()
  const [projectName, setProjectName] = useState("")
  const [projectElements, setProjectElements] = useState<ProjectElement[]>([])
  const [currentTab, setCurrentTab] = useState("text")
  const [textPrompt, setTextPrompt] = useState("")
  const [imagePrompt, setImagePrompt] = useState("")
  const [musicPrompt, setMusicPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showVideoComposer, setShowVideoComposer] = useState(false)

  const handleAddElement = async (type: "text" | "image" | "music") => {
    let prompt = ""

    switch (type) {
      case "text":
        prompt = textPrompt
        break
      case "image":
        prompt = imagePrompt
        break
      case "music":
        prompt = musicPrompt
        break
    }

    if (!prompt) {
      toast({
        title: "Error",
        description: `Please enter a prompt to generate ${type}.`,
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch(`/api/generate/${type}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          // Add other parameters as needed
        }),
      })

      if (!response.ok) {
        throw new Error(`Failed to generate ${type}`)
      }

      const data = await response.json()

      // Add the new element to the project
      const newElement: ProjectElement = {
        id: Date.now().toString(),
        type,
        content: type === "text" ? data.text : type === "image" ? data.imageUrl : data.musicUrl,
        prompt,
      }

      setProjectElements([...projectElements, newElement])

      // Clear the prompt
      switch (type) {
        case "text":
          setTextPrompt("")
          break
        case "image":
          setImagePrompt("")
          break
        case "music":
          setMusicPrompt("")
          break
      }

      toast({
        title: "Success",
        description: `${type.charAt(0).toUpperCase() + type.slice(1)} generated and added to your project!`,
      })
    } catch (error) {
      console.error(`Error generating ${type}:`, error)
      toast({
        title: "Error",
        description: `Failed to generate ${type}. Please try again.`,
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRemoveElement = (id: string) => {
    setProjectElements(projectElements.filter((element) => element.id !== id))
  }

  const handleSaveProject = async () => {
    if (!projectName) {
      toast({
        title: "Error",
        description: "Please enter a name for your project.",
        variant: "destructive",
      })
      return
    }

    if (projectElements.length === 0) {
      toast({
        title: "Error",
        description: "Your project is empty. Add some elements first.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch("/api/save/project", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: projectName,
          elements: projectElements,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to save project")
      }

      toast({
        title: "Success",
        description: "Project saved successfully!",
      })
    } catch (error) {
      console.error("Error saving project:", error)
      toast({
        title: "Error",
        description: "Failed to save project. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleVideoGenerated = (videoUrl: string) => {
    // Add the generated video to the project elements
    const newVideoElement: ProjectElement = {
      id: Date.now().toString(),
      type: "video",
      content: videoUrl,
      prompt: "Composed video from project elements",
    }

    setProjectElements([...projectElements, newVideoElement])
  }

  const renderElementPreview = (element: ProjectElement) => {
    switch (element.type) {
      case "text":
        return (
          <div className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md border p-3 text-sm">
            {element.content}
          </div>
        )
      case "image":
        return (
          <div className="flex justify-center">
            <img
              src={element.content || "/placeholder.svg"}
              alt="Generated image"
              className="max-h-40 rounded-md object-contain"
            />
          </div>
        )
      case "music":
        return (
          <div className="flex justify-center">
            <audio src={element.content} controls className="w-full" />
          </div>
        )
      case "video":
        return (
          <div className="flex justify-center">
            <video src={element.content} controls className="max-h-40 w-full rounded-md" />
          </div>
        )
    }
  }

  const getElementIcon = (type: string) => {
    switch (type) {
      case "text":
        return <TextIcon className="h-4 w-4" />
      case "image":
        return <ImageIcon className="h-4 w-4" />
      case "music":
        return <MusicIcon className="h-4 w-4" />
      case "video":
        return <VideoIcon className="h-4 w-4" />
      default:
        return null
    }
  }

  const hasRequiredElementsForVideo = () => {
    const hasImage = projectElements.some((el) => el.type === "image")
    return hasImage
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Multi-modal Project</h1>
          <p className="text-muted-foreground">
            Combine text, images, music, and videos in a single project for comprehensive creations.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-6 md:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Project Details</CardTitle>
                <CardDescription>Name your project and add elements to it.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="project-name">Project Name</Label>
                    <Input
                      id="project-name"
                      placeholder="Enter project name..."
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Add Elements</CardTitle>
                <CardDescription>Generate and add different types of content to your project.</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={currentTab} onValueChange={setCurrentTab}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="text">Text</TabsTrigger>
                    <TabsTrigger value="image">Image</TabsTrigger>
                    <TabsTrigger value="music">Music</TabsTrigger>
                  </TabsList>
                  <TabsContent value="text" className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="text-prompt">Text Prompt</Label>
                      <Textarea
                        id="text-prompt"
                        placeholder="Describe the text you want to generate..."
                        value={textPrompt}
                        onChange={(e) => setTextPrompt(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <Button
                      onClick={() => handleAddElement("text")}
                      disabled={isGenerating || !textPrompt}
                      className="w-full"
                    >
                      {isGenerating && currentTab === "text" ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Add Text
                        </>
                      )}
                    </Button>
                  </TabsContent>
                  <TabsContent value="image" className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="image-prompt">Image Prompt</Label>
                      <Textarea
                        id="image-prompt"
                        placeholder="Describe the image you want to generate..."
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <Button
                      onClick={() => handleAddElement("image")}
                      disabled={isGenerating || !imagePrompt}
                      className="w-full"
                    >
                      {isGenerating && currentTab === "image" ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Add Image
                        </>
                      )}
                    </Button>
                  </TabsContent>
                  <TabsContent value="music" className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="music-prompt">Music Prompt</Label>
                      <Textarea
                        id="music-prompt"
                        placeholder="Describe the music you want to generate..."
                        value={musicPrompt}
                        onChange={(e) => setMusicPrompt(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <Button
                      onClick={() => handleAddElement("music")}
                      disabled={isGenerating || !musicPrompt}
                      className="w-full"
                    >
                      {isGenerating && currentTab === "music" ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Add Music
                        </>
                      )}
                    </Button>
                  </TabsContent>
                </Tabs>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={() => setShowVideoComposer(!showVideoComposer)}
                  disabled={!hasRequiredElementsForVideo()}
                  className="w-full"
                  variant={showVideoComposer ? "outline" : "default"}
                >
                  {showVideoComposer ? (
                    "Hide Video Composer"
                  ) : (
                    <>
                      <VideoIcon className="mr-2 h-4 w-4" />
                      Compose Video
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>

            {showVideoComposer && (
              <VideoComposer projectElements={projectElements} onVideoGenerated={handleVideoGenerated} />
            )}
          </div>

          <div className="md:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Project Preview</CardTitle>
                <CardDescription>
                  {projectElements.length === 0
                    ? "Your project is empty. Add some elements to see them here."
                    : "Preview of your multi-modal project."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {projectElements.length === 0 ? (
                    <div className="flex h-40 flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
                      <p className="text-sm text-muted-foreground">
                        Use the panel on the left to add text, images, music, or compose videos for your project.
                      </p>
                      <div className="mt-4 flex items-center space-x-2">
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Elements will appear here</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {projectElements.map((element) => (
                        <div key={element.id} className="rounded-md border p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              {getElementIcon(element.type)}
                              <span className="text-sm font-medium capitalize">{element.type}</span>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveElement(element.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          {renderElementPreview(element)}
                          <div className="mt-2">
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">Prompt:</span> {element.prompt}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handleSaveProject}
                  disabled={projectElements.length === 0 || !projectName || isSaving}
                  className="w-full"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving Project...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Project
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

