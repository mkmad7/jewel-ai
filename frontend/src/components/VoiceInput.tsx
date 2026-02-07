import { useState } from 'react'
import './VoiceInput.css'

interface VoiceInputProps {
  transcript: string
  isListening: boolean
  onStartListening: () => void
  onStopListening: () => void
  onSubmit: (prompt: string) => void
  supported: boolean
  error: string | null
}

export function VoiceInput({
  transcript,
  isListening,
  onStartListening,
  onStopListening,
  onSubmit,
  supported,
  error,
}: VoiceInputProps) {
  const [textInput, setTextInput] = useState('')

  const handleSubmit = () => {
    const prompt = textInput || transcript
    if (prompt.trim()) {
      onSubmit(prompt)
      setTextInput('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="voice-input">
      <h3>Describe Your Design</h3>
      
      <div className="input-wrapper">
        <textarea
          value={textInput || transcript}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            supported
              ? 'Describe the jewelry you want... (e.g., "A rose gold ring with emerald gems and intricate filigree")'
              : 'Type to describe your jewelry design...'
          }
          rows={3}
          className="text-input"
        />
        
        {supported && (
          <button
            className={`voice-btn ${isListening ? 'listening' : ''}`}
            onClick={isListening ? onStopListening : onStartListening}
            title={isListening ? 'Stop listening' : 'Voice input'}
          >
            {isListening ? (
              <span className="recording-indicator">
                <span className="pulse" />
                ●
              </span>
            ) : (
              '🎤'
            )}
          </button>
        )}
      </div>
      
      {error && (
        <div className="error-message">{error}</div>
      )}
      
      {isListening && (
        <div className="listening-status">Listening... Speak now</div>
      )}
      
      <div className="prompt-suggestions">
        <p>Try saying:</p>
        <div className="suggestion-chips">
          {['Elegant diamond ring', 'Vintage gold necklace', 'Modern silver bracelet', 'Pearl earrings'].map((suggestion) => (
            <button
              key={suggestion}
              className="suggestion-chip"
              onClick={() => {
                setTextInput(suggestion)
                onSubmit(suggestion)
              }}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}