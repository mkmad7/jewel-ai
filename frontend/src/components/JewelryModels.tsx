import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'

interface JewelryProps {
  color?: string
  material?: string
  size?: number
  complexity?: number
  hasGems?: boolean
  gemColor?: string
}

const getMaterial = (type: string, color: string) => {
  const baseProps = {
    color: color,
    metalness: 0.95,
    roughness: 0.15,
  }

  switch (type) {
    case 'silver':
      return { ...baseProps, color: '#e5e5e5' }
    case 'gold':
      return { ...baseProps, color: '#ffd700' }
    case 'platinum':
      return { ...baseProps, color: '#e3e5e8', metalness: 1, roughness: 0.1 }
    case 'rose-gold':
      return { ...baseProps, color: '#b76e79' }
    case 'titanium':
      return { ...baseProps, color: '#6b7280', metalness: 0.9, roughness: 0.25 }
    default:
      return baseProps
  }
}

export function Ring({ color = '#8b5cf6', material = 'gold', size = 10, hasGems = true, gemColor = '#ff6b6b' }: JewelryProps) {
  const ringRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.y = state.clock.elapsedTime * 0.3
    }
  })

  const mat = useMemo(() => getMaterial(material, color), [material, color])
  const gemMat = useMemo(() => ({ 
    color: gemColor, 
    metalness: 0.1, 
    roughness: 0.05,
    transmission: 0.6,
    thickness: 1
  }), [gemColor])

  const ringRadius = size / 10
  const tubeRadius = 0.3 + (size / 100)

  return (
    <group ref={ringRef}>
      {/* Ring band */}
      <mesh castShadow receiveShadow>
        <torusGeometry args={[ringRadius, tubeRadius, 16, 100]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      
      {hasGems && (
        <>
          {/* Center gem */}
          <mesh position={[0, ringRadius + tubeRadius, 0]} castShadow>
            <octahedronGeometry args={[tubeRadius * 2, 0]} />
            <meshPhysicalMaterial {...gemMat} />
          </mesh>
          
          {/* Side gems */}
          <mesh position={[-ringRadius * 0.5, ringRadius + tubeRadius * 0.5, 0]} castShadow>
            <sphereGeometry args={[tubeRadius, 16, 16]} />
            <meshPhysicalMaterial {...gemMat} />
          </mesh>
          <mesh position={[ringRadius * 0.5, ringRadius + tubeRadius * 0.5, 0]} castShadow>
            <sphereGeometry args={[tubeRadius, 16, 16]} />
            <meshPhysicalMaterial {...gemMat} />
          </mesh>
        </>
      )}
    </group>
  )
}

export function Necklace({ color = '#8b5cf6', material = 'gold', size = 10, hasGems = true, gemColor = '#ff6b6b' }: JewelryProps) {
  const necklaceRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (necklaceRef.current) {
      necklaceRef.current.rotation.y = state.clock.elapsedTime * 0.2
    }
  })

  const mat = useMemo(() => getMaterial(material, color), [material, color])
  const gemMat = useMemo(() => ({ color: gemColor, metalness: 0.2, roughness: 0.1 }), [gemColor])
  const chainScale = size / 10

  return (
    <group ref={necklaceRef}>
      {/* Chain */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2
        const x = Math.cos(angle) * chainScale * 1.5
        const y = Math.sin(angle) * chainScale * 0.5
        return (
          <mesh key={i} position={[x, y, 0]} castShadow>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )
      })}
      
      {/* Center pendant */}
      <mesh position={[0, 0, 0]} castShadow>
        <tetrahedronGeometry args={[chainScale * 0.6, 1]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      
      {hasGems && (
        <mesh position={[0, -chainScale * 0.3, 0]} castShadow>
          <sphereGeometry args={[chainScale * 0.25, 16, 16]} />
          <meshPhysicalMaterial {...gemMat} transmission={0.5} />
        </mesh>
      )}
    </group>
  )
}

export function Bracelet({ color = '#8b5cf6', material = 'gold', size = 10, hasGems = true, gemColor = '#ff6b6b' }: JewelryProps) {
  const braceletRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (braceletRef.current) {
      braceletRef.current.rotation.x = state.clock.elapsedTime * 0.2
    }
  })

  const mat = useMemo(() => getMaterial(material, color), [material, color])
  const gemMat = useMemo(() => ({ color: gemColor, metalness: 0.2, roughness: 0.1 }), [gemColor])
  const braceletScale = size / 10

  return (
    <group ref={braceletRef}>
      {/* Links */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2
        const x = Math.cos(angle) * braceletScale * 1.2
        const y = Math.sin(angle) * braceletScale * 1.2
        return (
          <mesh key={i} position={[x, y, 0]} rotation={[0, 0, angle]} castShadow>
            <roundedBoxGeometry args={[braceletScale * 0.4, braceletScale * 0.8, braceletScale * 0.15, 4, 0.05]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )
      })}
      
      {hasGems && (
        /* Accent gems */
        Array.from({ length: 4 }).map((_, i) => {
          const angle = (i / 4) * Math.PI * 2 + Math.PI / 4
          const x = Math.cos(angle) * braceletScale * 1.2
          const y = Math.sin(angle) * braceletScale * 1.2
          return (
            <mesh key={`gem-${i}`} position={[x, y, braceletScale * 0.1]} castShadow>
              <sphereGeometry args={[braceletScale * 0.12, 8, 8]} />
              <meshPhysicalMaterial {...gemMat} transmission={0.5} />
            </mesh>
          )
        })
      )}
    </group>
  )
}

export function Earring({ color = '#8b5cf6', material = 'gold', size = 10, hasGems = true, gemColor = '#ff6b6b' }: JewelryProps) {
  const earringRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (earringRef.current) {
      earringRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.3
    }
  })

  const mat = useMemo(() => getMaterial(material, color), [material, color])
  const gemMat = useMemo(() => ({ color: gemColor, metalness: 0.2, roughness: 0.1 }), [gemColor])
  const scale = size / 10

  return (
    <group ref={earringRef}>
      {/* Hook */}
      <mesh position={[0, scale * 1.5, 0]} castShadow>
        <torusGeometry args={[scale * 0.2, 0.05, 8, 50, Math.PI]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      
      {/* Drop */}
      <mesh position={[0, scale * 0.3, 0]} castShadow>
        <coneGeometry args={[scale * 0.3, scale, 16]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      
      {hasGems && (
        <mesh position={[0, 0, 0]} castShadow>
          <dodecahedronGeometry args={[scale * 0.35, 0]} />
          <meshPhysicalMaterial {...gemMat} transmission={0.6} />
        </mesh>
      )}
    </group>
  )
}

export function Pendant({ color = '#8b5cf6', material = 'gold', size = 10, hasGems = true, gemColor = '#ff6b6b' }: JewelryProps) {
  const pendantRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (pendantRef.current) {
      pendantRef.current.rotation.y = state.clock.elapsedTime * 0.15
      pendantRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.1
    }
  })

  const mat = useMemo(() => getMaterial(material, color), [material, color])
  const gemMat = useMemo(() => ({ color: gemColor, metalness: 0.2, roughness: 0.1 }), [gemColor])
  const scale = size / 10

  return (
    <group ref={pendantRef}>
      {/* Bail (loop) */}
      <mesh position={[0, scale * 0.8, 0]} castShadow>
        <torusGeometry args={[scale * 0.15, 0.05, 8, 32]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      
      {/* Main body - heart shape approximation */}
      <group position={[0, 0, 0]}>
        {/* Left lobe */}
        <mesh position={[-scale * 0.25, scale * 0.2, 0]} castShadow>
          <sphereGeometry args={[scale * 0.35, 16, 16]} />
          <meshStandardMaterial {...mat} />
        </mesh>
        
        {/* Right lobe */}
        <mesh position={[scale * 0.25, scale * 0.2, 0]} castShadow>
          <sphereGeometry args={[scale * 0.35, 16, 16]} />
          <meshStandardMaterial {...mat} />
        </mesh>
        
        {/* Point */}
        <mesh position={[0, -scale * 0.3, 0]} rotation={[0, 0, Math.PI]} castShadow>
          <coneGeometry args={[scale * 0.4, scale * 0.6, 16]} />
          <meshStandardMaterial {...mat} />
        </mesh>
      </group>
      
      {hasGems && (
        <mesh position={[0, 0, scale * 0.15]} castShadow>
          <icosahedronGeometry args={[scale * 0.2, 0]} />
          <meshPhysicalMaterial {...gemMat} transmission={0.6} />
        </mesh>
      )}
    </group>
  )
}