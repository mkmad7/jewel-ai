import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei'
import { JewelryPiece } from '../types'
import { Ring, Necklace, Bracelet, Earring, Pendant } from './JewelryModels'
import './JewelryViewer.css'

interface JewelryViewerProps {
  piece: JewelryPiece | null
}

export function JewelryViewer({ piece }: JewelryViewerProps) {
  const [autoRotate, setAutoRotate] = useState(true)

  useEffect(() => {
    // Stop rotation when user generates a design
    if (piece) {
      setAutoRotate(false)
    }
  }, [piece])

  const getJewelryComponent = () => {
    if (!piece) return <Ring color="#8b5cf6" />

    const params = piece.parameters
    const color = (params.color as string) || '#8b5cf6'
    const material = (params.material as string) || 'gold'
    const size = (params.size as number) || 10
    const complexity = (params.complexity as number) || 50
    const hasGems = params.gemstones as boolean
    const gemColor = (params.gemColor as string) || '#ff6b6b'

    const props = {
      color,
      material,
      size,
      complexity,
      hasGems,
      gemColor,
    }

    switch (piece.geometry) {
      case 'ring':
        return <Ring {...props} />
      case 'necklace':
        return <Necklace {...props} />
      case 'bracelet':
        return <Bracelet {...props} />
      case 'earring':
        return <Earring {...props} />
      case 'pendant':
        return <Pendant {...props} />
      default:
        return <Ring {...props} />
    }
  }

  return (
    <div className="jewelry-viewer">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 5, 15]} fov={45} />
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={8}
          maxDistance={25}
          autoRotate={autoRotate}
          autoRotateSpeed={1}
        />
        
        <color attach="background" args={['#0f0f1a']} />
        <fog attach="fog" args={['#0f0f1a', 15, 35]} />
        
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 7]} intensity={1.2} castShadow />
        <pointLight position={[-5, 5, -5]} intensity={0.5} color="#6366f1" />
        <pointLight position={[5, -5, 5]} intensity={0.3} color="#8b5cf6" />
        
        <Environment preset="city" />
        
        <group>
          {getJewelryComponent()}
        </group>
      </Canvas>

      {!piece && (
        <div className="viewer-placeholder">
          <div className="placeholder-icon">💎</div>
          <h3>Design Your Jewelry</h3>
          <p>Adjust parameters on the left and click Generate to create your custom jewelry piece</p>
        </div>
      )}
    </div>
  )
}