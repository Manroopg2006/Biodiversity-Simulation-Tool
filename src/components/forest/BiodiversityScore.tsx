import { useEffect, useState } from 'react'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import type { BiodiversityAnalysis } from '@/types/types'

interface BiodiversityScoreProps {
  analysis: BiodiversityAnalysis
}

function getScoreClass(score: number) {
  if (score >= 80) return 'score-high'
  if (score >= 50) return 'score-medium'
  return 'score-low'
}

export default function BiodiversityScore({ analysis }: BiodiversityScoreProps) {
  const [displayScore, setDisplayScore] = useState(0)

  useEffect(() => {
    const target = analysis.score
    const duration = 800
    const steps = 50
    const increment = target / steps
    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= target) {
        setDisplayScore(target)
        clearInterval(timer)
      } else {
        setDisplayScore(Math.round(current))
      }
    }, duration / steps)
    return () => clearInterval(timer)
  }, [analysis.score])

  const scoreClass = getScoreClass(analysis.score)

  return (
    <div className="flex flex-col gap-4">
      {/* Score dial */}
      <div className="flex items-center gap-4">
        <div
          className={`rounded-xl px-5 py-3 flex flex-col items-center justify-center min-w-[88px] ${scoreClass}`}
        >
          <span className="text-4xl font-mono font-bold leading-none">{displayScore}</span>
          <span className="text-xs font-medium mt-1 opacity-90">/100</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-semibold text-foreground">{analysis.label}</p>
          <p className="text-xs text-muted-foreground capitalize">{analysis.forestState} ecosystem</p>
          <div className="mt-2">
            <Progress value={displayScore} className="h-2" />
          </div>
        </div>
      </div>

      {/* Narrative */}
      {analysis.analysisNarrative && (
        <p className="text-sm text-muted-foreground text-pretty leading-relaxed border-l-2 border-primary/40 pl-3">
          {analysis.analysisNarrative}
        </p>
      )}

      <Separator />

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <MetricCell
          label="Species Richness"
          value={String(analysis.richness)}
          sublabel="distinct species"
        />
        <MetricCell
          label="Shannon Index"
          value={analysis.shannonIndex.toFixed(2)}
          sublabel="diversity score"
        />
        <MetricCell
          label="Evenness"
          value={`${(analysis.evenness * 100).toFixed(0)}%`}
          sublabel="Pielou's J"
        />
      </div>
    </div>
  )
}

function MetricCell({
  label,
  value,
  sublabel,
}: {
  label: string
  value: string
  sublabel: string
}) {
  return (
    <div className="rounded-md border border-border p-3 flex flex-col gap-1">
      <span className="text-xs text-muted-foreground uppercase tracking-wide leading-none">
        {label}
      </span>
      <span className="text-xl font-mono font-semibold text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{sublabel}</span>
    </div>
  )
}
