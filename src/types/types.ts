export interface SpeciesEntry {
  id: string
  name: string
  quantity: number
}

export interface SpeciesDependency {
  source: string
  target: string
  strength: number // 0–1
  type: 'pollinator' | 'nutrient' | 'shelter' | 'competition' | 'mycorrhizal'
}

export interface SpeciesNode {
  id: string
  name: string
  quantity: number
  category: 'conifer' | 'deciduous' | 'shrub' | 'groundcover' | 'unknown'
  keystone: boolean // true = critical hub node
}

export interface DependencyWeb {
  nodes: SpeciesNode[]
  links: SpeciesDependency[]
}

export interface BiodiversityAnalysis {
  score: number // 0–100
  label: 'Thriving' | 'Healthy' | 'At Risk' | 'Critical'
  shannonIndex: number
  richness: number
  evenness: number
  dependencyWeb: DependencyWeb
  recommendations: string[]
  forestState: 'thriving' | 'healthy' | 'stressed' | 'dying'
  analysisNarrative: string
}

export interface ForestPlan {
  species: SpeciesEntry[]
}
