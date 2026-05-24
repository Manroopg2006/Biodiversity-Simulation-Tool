import { Lightbulb, Leaf } from 'lucide-react'

interface RecommendationsProps {
  recommendations: string[]
}

export default function Recommendations({ recommendations }: RecommendationsProps) {
  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="text-sm text-muted-foreground italic">
        No recommendations available.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Lightbulb className="w-4 h-4 text-primary shrink-0" />
        <span>AI Recommendations</span>
      </div>
      <ul className="space-y-2">
        {recommendations.map((rec, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm text-muted-foreground rounded-md bg-muted/50 px-3 py-2.5 border border-border/50"
          >
            <Leaf className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
            <span className="text-pretty">{rec}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
