import { TextIcon, ImageIcon, VideoIcon, MusicIcon, LayersIcon, SparklesIcon } from "lucide-react"

export function FeatureSection() {
  const features = [
    {
      icon: <TextIcon className="h-10 w-10" />,
      title: "AI Text Generation",
      description: "Create blogs, summaries, and personalized emails using advanced language models.",
    },
    {
      icon: <ImageIcon className="h-10 w-10" />,
      title: "AI Image Generation",
      description: "Generate stunning images from text descriptions with Stable Diffusion.",
    },
    {
      icon: <VideoIcon className="h-10 w-10" />,
      title: "AI Video Creation",
      description: "Transform your ideas into short videos with Hugging Face Video Diffusion.",
    },
    {
      icon: <MusicIcon className="h-10 w-10" />,
      title: "AI Music Composition",
      description: "Compose original music pieces with Google Magenta's MusicVAE & MelodyRNN.",
    },
    {
      icon: <LayersIcon className="h-10 w-10" />,
      title: "Multi-modal Projects",
      description: "Combine text, images, and music in a single project for comprehensive creations.",
    },
    {
      icon: <SparklesIcon className="h-10 w-10" />,
      title: "Real-time Fine-tuning",
      description: "Adjust and refine AI-generated content to match your exact vision.",
    },
  ]

  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-muted">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">Powerful AI Features</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Our platform combines multiple AI technologies to provide a comprehensive creative toolkit.
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 py-12 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div key={index} className="flex flex-col items-center space-y-4 rounded-lg border p-6 bg-background">
              <div className="text-primary">{feature.icon}</div>
              <div className="space-y-2 text-center">
                <h3 className="font-bold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

