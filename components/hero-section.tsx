import Link from "next/link"
import { Button } from "@/components/ui/button"

export function HeroSection() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48">
      <div className="container px-4 md:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
          <div className="flex flex-col justify-center space-y-4">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                Unleash Your Creativity with AI
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                Generate stunning text, images, videos, and music with our AI-powered creativity assistant. Combine
                different media types for truly unique creations.
              </p>
            </div>
            <div className="flex flex-col gap-2 min-[400px]:flex-row">
              <Link href="/signup">
                <Button size="lg" className="w-full">
                  Get Started
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="w-full">
                  Explore Features
                </Button>
              </Link>
            </div>
          </div>
          <div className="flex items-center justify-center">
            <div className="relative h-[450px] w-[450px] rounded-full bg-gradient-to-b from-purple-500 to-indigo-700 p-1">
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-32 w-32 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500"></div>
                  <div className="h-32 w-32 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500"></div>
                  <div className="h-32 w-32 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-500"></div>
                  <div className="h-32 w-32 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

