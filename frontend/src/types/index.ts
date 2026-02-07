export type ParameterType = 'slider' | 'color' | 'select' | 'toggle'

export interface DesignParameter {
  id: string
  name: string
  type: ParameterType
  value: string | number | boolean
  min?: number
  max?: number
  step?: number
  options?: string[]
}

export interface JewelryPiece {
  id: string
  name: string
  geometry: string
  material: string
  color: string
  parameters: Record<string, string | number | boolean>
}

export interface DesignState {
  prompt: string
  parameters: DesignParameter[]
  generatedPiece: JewelryPiece | null
  isGenerating: boolean
}