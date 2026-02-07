import { useState, useCallback } from 'react'
import { DesignState, DesignParameter } from './types'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { generateJewelryDesign } from './services/ollama'
import { JewelryViewer } from './components/JewelryViewer'
import { ParameterPanel } from './components/ParameterPanel'
import { VoiceInput } from './components/VoiceInput'
import './App.css'

const defaultParameters: DesignParameter[] = [
  { id: 'type', name: 'Type', type: 'select', value: 'ring', options: ['ring', 'necklace', 'bracelet', 'earring', 'pendant'] },
  { id: 'complexity', name: 'Complexity', type: 'slider', value: 50, min: 0, max: 100, step: 1 },
  { id: 'size', name: 'Size', type: 'slider', value: 10, min: 5, max: 30, step: 0.5 },
  { id: 'color', name: 'Primary Color', type: 'color', value: '#8b5cf6' },
  { id: 'material', name: 'Material', type: 'select', value: 'gold', options: ['gold', 'silver', 'platinum', 'rose-gold', 'titanium'] },
  { id: 'gemstones', name: 'Include Gemstones', type: 'toggle', value: true },
  { id: 'gemColor', name: 'Gemstone Color', type: 'color', value: '#ff6b6b' },
  { id: 'engraving', name: 'Add Engraving', type: 'toggle', value: false },
  { id: 'engravingText', name: 'Engraving Text', type: 'select', value: '', options: ['', 'Forever', 'Love', 'Eternity', 'Custom'] },
]

function App() {
  const [designState, setDesignState] = useState<DesignState>({
    prompt: '',
    parameters: defaultParameters,
    generatedPiece: null,
    isGenerating: false,
  })

  const { transcript, isListening, startListening, stopListening, error: speechError, supported } = 
    useSpeechRecognition()

  const handleParameterChange = useCallback((id: string, value: string | number | boolean) => {
    setDesignState((prev) => ({
      ...prev,
      parameters: prev.parameters.map((p) => 
        p.id === id ? { ...p, value } : p
      ),
    }))
  }, [])

  const handlePromptSubmit = useCallback(async (promptText: string) => {
    const prompt = promptText || transcript
    if (!prompt.trim()) return

    setDesignState((prev) => ({ ...prev, isGenerating: true, prompt }))

    const response = await generateJewelryDesign(prompt, designState.parameters)

    if (response.success) {
      setDesignState((prev) => ({
        ...prev,
        generatedPiece: {
          id: Date.now().toString(),
          name: 'Generated Design',
          geometry: response.design?.geometry || 'ring',
          material: response.design?.material || 'gold',
          color: designState.parameters.find(p => p.id === 'color')?.value as string || '#8b5cf6',
          parameters: Object.fromEntries(
            designState.parameters.map(p => [p.id, p.value])
          ),
        },
        isGenerating: false,
      }))
    } else {
      // Fallback to manual parameters
      setDesignState((prev) => ({
        ...prev,
        generatedPiece: {
          id: Date.now().toString(),
          name: 'Custom Design',
          geometry: (designState.parameters.find(p => p.id === 'type')?.value as string) || 'ring',
          material: (designState.parameters.find(p => p.id === 'material')?.value as string) || 'gold',
          color: (designState.parameters.find(p => p.id === 'color')?.value as string) || '#8b5cf6',
          parameters: Object.fromEntries(
            designState.parameters.map(p => [p.id, p.value])
          ),
        },
        isGenerating: false,
      }))
    }
  }, [transcript, designState.parameters])

  return (
    <div className="app">
      <header className="header">
        <h1>
          <span className="jewel-icon">💎</span>
          Jewel AI
        </h1>
        <p>AI-Powered Jewelry Design Studio</p>
      </header>

      <main className="main">
        <aside className="sidebar">
          <VoiceInput
            transcript={transcript}
            isListening={isListening}
            onStartListening={startListening}
            onStopListening={stopListening}
            onSubmit={handlePromptSubmit}
            supported={supported}
            error={speechError}
          />

          <ParameterPanel
            parameters={designState.parameters}
            onChange={handleParameterChange}
          />

          <button
            className="generate-btn"
            onClick={() => handlePromptSubmit(transcript)}
            disabled={designState.isGenerating}
          >
            {designState.isGenerating ? (
              <>
                <span className="spinner" />
                Generating...
              </>
            ) : (
              <>
                <span className="sparkle">✨</span>
                Generate Design
              </>
            )}
          </button>
        </aside>

        <section className="viewport">
          <JewelryViewer piece={designState.generatedPiece} />
          
          {designState.generatedPiece && (
            <div className="design-info">
              <h3>{designState.generatedPiece.name}</h3>
              <p>{designState.generatedPiece.material} • {designState.generatedPiece.geometry}</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App