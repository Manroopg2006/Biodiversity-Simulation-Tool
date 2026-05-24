import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import ForestScene from '@/components/forest/ForestScene'
import DependencyWebChart from '@/components/forest/DependencyWebChart'
import BiodiversityScore from '@/components/forest/BiodiversityScore'
import Reccomendations from "@/components/forest/Reccomendations";
import type { BiodiversityAnalysis } from '@/types/types'
import {
  ArrowLeft,
  RefreshCw,
  TreePine,
  Network,
  AlertTriangle,
  Info,
} from 'lucide-react'

interface LocationState {
  analysis: BiodiversityAnalysis
  plan: Array<{ name: string; quantity: number }>
}

const STATE_BADGE: Record<BiodiversityAnalysis['forestState'], { label: string; cls: string }> = {
  thriving: { label: '🌿 Thriving', cls: 'bg-primary text-primary-foreground' },
  healthy: { label: '🌱 Healthy', cls: 'bg-green-600 text-white' },
  stressed: { label: '🍂 Stressed', cls: 'bg-amber-500 text-white' },
  dying: { label: '🪵 Dying', cls: 'bg-muted-foreground text-white' },
}

export default function VisualizePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as LocationState | undefined

  if (!state?.analysis) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <AlertTriangle className="w-10 h-10 text-amber-500" />
        <h2 className="text-xl font-semibold">No analysis data found</h2>
        <p className="text-muted-foreground text-center text-pretty">
          Please go back and submit a forest plan first.
        </p>
        <Button onClick={() => navigate('/plan')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Plan Input
        </Button>
      </div>
    )
  }

  const { analysis, plan } = state
  const dependencyWeb = { nodes: analysis.dependencyWeb?.nodes ?? [], links: analysis.dependencyWeb?.links ?? [] }
  const badgeInfo = STATE_BADGE[analysis.forestState]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="border-b border-border bg-card px-4 py-3 flex items-center gap-3 flex-wrap">
        <Button variant="ghost" size="sm" onClick={() => navigate('/plan')} className="shrink-0">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Edit Plan
        </Button>
        <Separator orientation="vertical" className="h-5 hidden md:block" />
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <TreePine className="w-4 h-4 text-primary shrink-0" />
          <h1 className="text-base font-semibold truncate">
            ForestIQ &mdash; {plan.length} species &middot; {plan.reduce((s, x) => s + x.quantity, 0).toLocaleString()} trees
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${badgeInfo.cls}`}>
            {badgeInfo.label}
          </span>
          <Button variant="outline" size="sm" onClick={() => navigate('/plan')}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            New Plan
          </Button>
        </div>
      </header>

      {/* Main content: responsive grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-0 overflow-hidden">

        {/* Left column: 3D Forest + Dependency Web */}
        <div className="flex flex-col border-r border-border overflow-hidden">
          {/* 3D Forest */}
          <div className="relative" style={{ height: '55vh', minHeight: '300px' }}>
            <ForestScene
              nodes={dependencyWeb.nodes}
              forestState={analysis.forestState}
              score={analysis.score}
            />
            {/* Overlay label */}
            <div className="absolute top-3 left-3 pointer-events-none">
              <div className="bg-background/70 backdrop-blur-sm rounded-md px-2.5 py-1.5 border border-border text-xs text-muted-foreground flex items-center gap-1.5">
                <Info className="w-3 h-3" />
                Drag to rotate · Scroll to zoom
              </div>
            </div>
            {/* Score overlay */}
            <div className="absolute top-3 right-3 pointer-events-none">
              <div className={`rounded-lg px-3 py-2 text-center ${analysis.score >= 80 ? 'score-high' : analysis.score >= 50 ? 'score-medium' : 'score-low'}`}>
                <span className="text-2xl font-mono font-bold">{analysis.score}</span>
                <span className="text-xs block opacity-80">/ 100</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Dependency Web */}
          <div className="flex-1 flex flex-col p-4 min-h-0" style={{ minHeight: '320px' }}>
            <div className="flex items-center gap-2 mb-3">
              <Network className="w-4 h-4 text-primary shrink-0" />
              <h2 className="text-sm font-semibold">Species Dependency Web</h2>
              <Badge variant="secondary" className="text-xs">
                {dependencyWeb.nodes.length} nodes · {dependencyWeb.links.length} links
              </Badge>
            </div>
            <div className="flex-1 min-h-0">
              {dependencyWeb.nodes.length > 0 ? (
                <DependencyWebChart web={dependencyWeb} />
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  <Skeleton className="w-full h-48" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Score + Recommendations + Species list */}
        <div className="flex flex-col overflow-y-auto">
          {/* Biodiversity Score */}
          <Card className="m-4 mb-0 border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Biodiversity Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BiodiversityScore analysis={analysis} />
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card className="m-4 mb-0 border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Improvement Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Reccomendations recommendations={analysis.recommendations} />
            </CardContent>
          </Card>

          {/* Species summary */}
          <Card className="m-4 border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Your Species Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {plan.map((s, i) => {
                  const total = plan.reduce((sum, x) => sum + x.quantity, 0)
                  const pct = total > 0 ? Math.round((s.quantity / total) * 100) : 0
                  const node = dependencyWeb.nodes.find(
                    (n) => n.name.toLowerCase() === s.name.toLowerCase()
                  )
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-foreground truncate flex items-center gap-1">
                            {s.name}
                            {node?.keystone && (
                              <span className="text-primary text-[10px]">⭐</span>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground shrink-0 ml-2">
                            {s.quantity.toLocaleString()} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer footer */}
          <div className="mx-4 mb-4 p-3 rounded-md border border-amber-500/20 bg-amber-500/5 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground text-pretty">
              <strong className="text-foreground">Educational only.</strong> ForestIQ does not
              constitute professional forestry advice.{' '}
              <button
                onClick={() => navigate('/disclaimer')}
                className="underline hover:text-foreground transition-colors"
              >
                Full disclaimer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
