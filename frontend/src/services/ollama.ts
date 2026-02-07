import { DesignParameter } from './types'

export interface GenerationResponse {
  success: boolean
  design?: {
    geometry: string
    material: string
    texture?: string
  }
  error?: string
}

export async function generateJewelryDesign(
  prompt: string,
  parameters: DesignParameter[]
): Promise<GenerationResponse> {
  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, parameters }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return { success: true, design: data.design }
  } catch (error) {
    console.error('Failed to generate design:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}