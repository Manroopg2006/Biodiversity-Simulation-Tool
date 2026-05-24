import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Leaf, TreePine, Network, Sparkles, AlertTriangle } from 'lucide-react'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
        {/* Logo mark */}
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mx-auto">
            <TreePine className="w-12 h-12 text-primary" />
          </div>
          <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-primary/20 animate-pulse-ring" />
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-bold mb-4">
          <span className="gradient-text">ForestIQ</span>
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mb-4 text-pretty">
          Visualize your forest. Understand biodiversity. Build ecosystems that thrive.
        </p>

        <p className="text-base text-muted-foreground max-w-xl mb-12 text-pretty">
          Input your tree planting plan, get an AI biodiversity score, explore a living 3D forest,
          and discover how species depend on each other.
        </p>

        <Button
          size="lg"
          className="text-lg px-10 py-6 h-auto font-semibold shadow-lg hover:shadow-xl transition-shadow"
          onClick={() => navigate('/plan')}
        >
          <Leaf className="w-5 h-5 mr-2" />
          Start Your Forest Plan
        </Button>

        <button
          onClick={() => navigate('/disclaimer')}
          className="mt-6 text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline transition-colors"
        >
          Educational disclaimer
        </button>
      </div>

      {/* Feature highlights */}
      <div className="w-full max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<TreePine className="w-6 h-6 text-primary" />}
            title="Living 3D Forest"
            description="Watch your forest thrive or wither in a real-time 3D scene that responds to your plan's diversity."
          />
          <FeatureCard
            icon={<Network className="w-6 h-6 text-primary" />}
            title="Dependency Web"
            description="See how species rely on each other. Remove a keystone species and watch the ecosystem collapse."
          />
          <FeatureCard
            icon={<Sparkles className="w-6 h-6 text-primary" />}
            title="AI Biodiversity Score"
            description="Get an instant AI-powered biodiversity score with plain-English recommendations."
          />
        </div>
      </div>

      {/* Disclaimer banner */}
      <div className="w-full border-t border-border bg-muted/50 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center gap-2 text-xs text-muted-foreground">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
          <span>
            ForestIQ is for <strong>educational purposes only</strong> and does not constitute professional forestry advice.{' '}
            <button
              onClick={() => navigate('/disclaimer')}
              className="underline hover:text-foreground transition-colors"
            >
              Read full disclaimer
            </button>
          </span>
        </div>
      </div>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="rounded-lg border bg-card p-6 h-full flex flex-col gap-3 hover:border-primary/40 transition-colors">
      <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <h3 className="font-semibold text-foreground text-balance">{title}</h3>
      <p className="text-sm text-muted-foreground text-pretty flex-1">{description}</p>
    </div>
  )
}