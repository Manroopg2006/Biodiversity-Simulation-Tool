import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { TreePine, Plus, Trash2, ArrowLeft, Leaf, AlertCircle, Loader2, Info } from 'lucide-react'
import { type SpeciesEntry, type BiodiversityAnalysis } from '@/types/types'
import { supabase } from '@/db/superbase'
import { toast } from 'sonner'

const EXAMPLE_PLANS = [
  {
    label: 'Thriving Diverse Forest',
    species: [
      { name: 'White Oak', quantity: 40 },
      { name: 'Sugar Maple', quantity: 35 },
      { name: 'Eastern White Pine', quantity: 25 },
      { name: 'River Birch', quantity: 20 },
      { name: 'American Basswood', quantity: 15 },
      { name: 'Wild Serviceberry', quantity: 10 },
    ],
  },
  {
    label: 'Monoculture (Low Score)',
    species: [{ name: 'Scots Pine', quantity: 500 }],
  },
  {
    label: 'Mixed Woodland',
    species: [
      { name: 'Douglas Fir', quantity: 60 },
      { name: 'Red Alder', quantity: 30 },
      { name: 'Vine Maple', quantity: 20 },
    ],
  },
]

function generateId() {
  return Math.random().toString(36).slice(2, 9)
}

export default function PlanInputPage() {
  const navigate = useNavigate()
  const [species, setSpecies] = useState<SpeciesEntry[]>([
    { id: generateId(), name: '', quantity: 1 },
  ])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const addRow = () => {
    setSpecies((prev) => [...prev, { id: generateId(), name: '', quantity: 1 }])
  }

  const removeRow = (id: string) => {
    if (species.length === 1) return
    setSpecies((prev) => prev.filter((s) => s.id !== id))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[`name-${id}`]
      delete next[`qty-${id}`]
      return next
    })
  }

  const updateName = (id: string, value: string) => {
    setSpecies((prev) => prev.map((s) => (s.id === id ? { ...s, name: value } : s)))
    setErrors((prev) => ({ ...prev, [`name-${id}`]: '' }))
  }

  const updateQuantity = (id: string, value: string) => {
    const num = parseInt(value, 10)
    setSpecies((prev) =>
      prev.map((s) => (s.id === id ? { ...s, quantity: isNaN(num) ? 0 : num } : s))
    )
    setErrors((prev) => ({ ...prev, [`qty-${id}`]: '' }))
  }

  const loadExample = (plan: (typeof EXAMPLE_PLANS)[0]) => {
    setSpecies(plan.species.map((s) => ({ ...s, id: generateId() })))
    setErrors({})
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    let valid = true
    for (const s of species) {
      if (!s.name.trim()) {
        newErrors[`name-${s.id}`] = 'Species name is required'
        valid = false
      }
      if (!s.quantity || s.quantity < 1) {
        newErrors[`qty-${s.id}`] = 'Must be ≥ 1'
        valid = false
      }
    }
    setErrors(newErrors)
    return valid
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      const payload = species.map((s) => ({ name: s.name.trim(), quantity: s.quantity }))
      const { data, error } = await supabase.functions.invoke<BiodiversityAnalysis>(
        'analyze-biodiversity',
        { body: { species: payload } }
      )
      if (error) {
        const msg = await error?.context?.text?.()
        toast.error(msg || 'Analysis failed. Please try again.')
        return
      }
      if (!data) {
        toast.error('No response from analysis. Please try again.')
        return
      }
      navigate('/visualize', { state: { analysis: data, plan: payload } })
    } catch (err) {
      console.error(err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const totalTrees = species.reduce((sum, s) => sum + (s.quantity || 0), 0)

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-balance">Design Your Forest Plan</h1>
          </div>
          <p className="text-muted-foreground text-pretty">
            Add tree species and their quantities. The AI will score your plan's biodiversity and
            render a living 3D forest.
          </p>
        </div>

        {/* Example plans */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Quick Examples
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {EXAMPLE_PLANS.map((plan) => (
              <Button
                key={plan.label}
                variant="outline"
                size="sm"
                onClick={() => loadExample(plan)}
                className="text-xs"
              >
                <TreePine className="w-3 h-3 mr-1" />
                {plan.label}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Species input table */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Species List</CardTitle>
            <CardDescription>
              Add as many species as you'd like. Diverse plans score higher.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Column headers */}
            <div className="grid grid-cols-[1fr_100px_40px] gap-3 mb-2 px-1">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                Species Name
              </Label>
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                Qty
              </Label>
              <span />
            </div>

            <div className="space-y-3">
              {species.map((s) => (
                <div key={s.id} className="grid grid-cols-[1fr_100px_40px] gap-3 items-start">
                  <div>
                    <Input
                      placeholder="e.g., Oak, Maple, Pine..."
                      value={s.name}
                      onChange={(e) => updateName(s.id, e.target.value)}
                      className={errors[`name-${s.id}`] ? 'border-destructive' : ''}
                    />
                    {errors[`name-${s.id}`] && (
                      <p className="text-xs text-destructive mt-1">{errors[`name-${s.id}`]}</p>
                    )}
                  </div>
                  <div>
                    <Input
                      type="number"
                      min="1"
                      value={s.quantity}
                      onChange={(e) => updateQuantity(s.id, e.target.value)}
                      className={errors[`qty-${s.id}`] ? 'border-destructive' : ''}
                    />
                    {errors[`qty-${s.id}`] && (
                      <p className="text-xs text-destructive mt-1">{errors[`qty-${s.id}`]}</p>
                    )}
                  </div>
                  <button
                    onClick={() => removeRow(s.id)}
                    disabled={species.length === 1}
                    className="pt-2"
                  >
                    <Trash2 className="w-4 h-4 text-destructive opacity-50 hover:opacity-100 disabled:opacity-20 transition-opacity" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add row button */}
            <Button
              variant="outline"
              size="sm"
              onClick={addRow}
              className="mt-4 w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Species
            </Button>

            {/* Summary */}
            <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Trees</p>
                  <p className="text-2xl font-bold">{totalTrees}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Species Types</p>
                  <p className="text-2xl font-bold">{species.filter((s) => s.name.trim()).length}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit button */}
        <Button
          onClick={handleSubmit}
          disabled={loading}
          size="lg"
          className="w-full mb-4"
        >
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {loading ? 'Analyzing...' : 'Analyze & Visualize Forest'}
        </Button>

        {/* Info notice */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 border border-blue-100 dark:bg-blue-950 dark:border-blue-800">
          <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-700 dark:text-blue-300">
            <strong>Tip:</strong> Click one of the example plans above to load pre-configured forest
            scenarios, or build your own. The analysis uses AI to score biodiversity based on
            species diversity, ecological relationships, and forest health indicators.
          </p>
        </div>
      </div>
    </div>
  )
}
