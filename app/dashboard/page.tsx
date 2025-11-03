"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TextIcon, ImageIcon, VideoIcon, MusicIcon, LayersIcon, ClockIcon } from "lucide-react"
import { useAuth } from "@/lib/auth-provider"
import { useToast } from "@/components/ui/use-toast"

type CreationStats = {
  text: number
  image: number
  video: number
  music: number
  multimodal: number
}

type RecentCreation = {
  id: string
  type: "text" | "image" | "video" | "music" | "multimodal"
  title: string
  createdAt: string
  thumbnail?: string
}

export default function Dashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [stats, setStats] = useState<CreationStats>({
    text: 0,
    image: 0,
    video: 0,
    music: 0,
    multimodal: 0,
  })
  const [recentCreations, setRecentCreations] = useState<RecentCreation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // In a real app, this would be an API call
        // For demo purposes, we'll simulate the data

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        setStats({
          text: 12,
          image: 8,
          video: 5, // Updated to include videos
          music: 5,
          multimodal: 2,
        })

        setRecentCreations([
          {
            id: "1",
            type: "text",
            title: "Marketing Blog Post",
            createdAt: "2025-04-01T10:30:00Z",
          },
          {
            id: "2",
            type: "image",
            title: "Futuristic City Landscape",
            createdAt: "2025-04-02T14:15:00Z",
            thumbnail: "/placeholder.svg?height=100&width=100",
          },
          {
            id: "3",
            type: "video",
            title: "Product Animation",
            createdAt: "2025-04-02T16:45:00Z",
            thumbnail: "/placeholder.svg?height=100&width=100",
          },
          {
            id: "4",
            type: "music",
            title: "Ambient Soundtrack",
            createdAt: "2025-04-03T09:20:00Z",
          },
          {
            id: "5",
            type: "multimodal",
            title: "Interactive Presentation",
            createdAt: "2025-04-03T11:10:00Z",
            thumbnail: "/placeholder.svg?height=100&width=100",
          },
          {
            id: "6",
            type: "video",
            title: "Composed Video from Project",
            createdAt: "2025-04-03T15:30:00Z",
            thumbnail: "/placeholder.svg?height=100&width=100",
          },
        ])
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
        toast({
          title: "Error",
          description: "Failed to load dashboard data. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [toast])

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "text":
        return <TextIcon className="h-4 w-4" />
      case "image":
        return <ImageIcon className="h-4 w-4" />
      case "video":
        return <VideoIcon className="h-4 w-4" />
      case "music":
        return <MusicIcon className="h-4 w-4" />
      case "multimodal":
        return <LayersIcon className="h-4 w-4" />
      default:
        return null
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}! Here's an overview of your creative projects.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Text Creations</CardTitle>
              <TextIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.text}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Image Creations</CardTitle>
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.image}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Video Creations</CardTitle>
              <VideoIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.video}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Music Creations</CardTitle>
              <MusicIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.music}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Multi-modal</CardTitle>
              <LayersIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.multimodal}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Creations</CardTitle>
            <CardDescription>Your most recent AI-generated content across all categories.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <p className="text-muted-foreground">Loading your recent creations...</p>
                  </div>
                </div>
              ) : recentCreations.length === 0 ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <p className="text-muted-foreground">You haven't created anything yet.</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y">
                  {recentCreations.map((creation) => (
                    <div key={creation.id} className="flex items-center py-4">
                      {creation.thumbnail ? (
                        <div className="mr-4 h-12 w-12 overflow-hidden rounded-md">
                          <img
                            src={creation.thumbnail || "/placeholder.svg"}
                            alt={creation.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-md bg-muted">
                          {getTypeIcon(creation.type)}
                        </div>
                      )}
                      <div className="flex-1">
                        <h4 className="font-medium">{creation.title}</h4>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <span className="flex items-center">
                            {getTypeIcon(creation.type)}
                            <span className="ml-1 capitalize">{creation.type}</span>
                          </span>
                          <span className="mx-2">•</span>
                          <span className="flex items-center">
                            <ClockIcon className="mr-1 h-3 w-3" />
                            {formatDate(creation.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

