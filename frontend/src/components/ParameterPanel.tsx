import { DesignParameter, ParameterType } from '../types'
import './ParameterPanel.css'

interface ParameterPanelProps {
  parameters: DesignParameter[]
  onChange: (id: string, value: string | number | boolean) => void
}

export function ParameterPanel({ parameters, onChange }: ParameterPanelProps) {
  const renderControl = (param: DesignParameter) => {
    switch (param.type) {
      case 'slider':
        return (
          <div className="parameter-control" key={param.id}>
            <label className="parameter-label">
              {param.name}
              <span className="parameter-value">{param.value}</span>
            </label>
            <input
              type="range"
              min={param.min}
              max={param.max}
              step={param.step}
              value={param.value as number}
              onChange={(e) => onChange(param.id, parseFloat(e.target.value))}
              className="slider"
            />
          </div>
        )

      case 'color':
        return (
          <div className="parameter-control" key={param.id}>
            <label className="parameter-label">{param.name}</label>
            <div className="color-picker-wrapper">
              <div
                className="color-preview"
                style={{ backgroundColor: param.value as string }}
              />
              <input
                type="color"
                value={param.value as string}
                onChange={(e) => onChange(param.id, e.target.value)}
                className="color-input"
              />
            </div>
          </div>
        )

      case 'select':
        return (
          <div className="parameter-control" key={param.id}>
            <label className="parameter-label">{param.name}</label>
            <select
              value={param.value as string}
              onChange={(e) => onChange(param.id, e.target.value)}
              className="select"
            >
              {param.options?.map((option) => (
                <option key={option} value={option}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </option>
              ))}
            </select>
          </div>
        )

      case 'toggle':
        return (
          <div className="parameter-control toggle-control" key={param.id}>
            <label className="parameter-label">{param.name}</label>
            <button
              className={`toggle ${param.value ? 'active' : ''}`}
              onClick={() => onChange(param.id, !param.value)}
            >
              <span className="toggle-slider" />
            </button>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="parameter-panel">
      <h3>Design Parameters</h3>
      <div className="parameters-list">
        {parameters.map(renderControl)}
      </div>
    </div>
  )
}