import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Physics, RigidBody } from '@react-three/rapier'
import { useTexture, ContactShadows, Html } from '@react-three/drei'
import * as THREE from 'three'

// A small warm palette for books without real cover art yet.
const FALLBACK_COLORS = ['#d6870f', '#6b5d46', '#d6342a', '#a85e12']

// Seeded pseudo-random so each book's spawn position/rotation is stable
// across re-renders (not reshuffled every time React re-renders).
function seededRand(seed) {
  const x = Math.sin(seed + 1) * 43758.5453
  return x - Math.floor(x)
}

function CameraRig() {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(0, 6.4, 7.2)
    camera.lookAt(0, 0, 0)
  }, [camera])
  return null
}

// A physical, textured book that actually falls under gravity and settles
// where the physics solver puts it — no scripted positions.
function PhysicsBook({ book, index, count, canHover, isActive, onActivate }) {
  const bodyRef = useRef(null)
  const seed = index * 17.3
  const spreadX = Math.min(4.6, 0.55 * count)
  const x = (seededRand(seed) - 0.5) * 2 * spreadX
  const z = (seededRand(seed + 1) - 0.5) * 1.8
  const y = 6 + index * 1.1
  const rx = seededRand(seed + 2) * Math.PI
  const ry = seededRand(seed + 3) * Math.PI * 2
  const rz = seededRand(seed + 4) * Math.PI

  const coverTexture = book.cover ? useTexture(book.cover) : null
  const fallbackColor = FALLBACK_COLORS[index % FALLBACK_COLORS.length]

  const [hovered, setHovered] = useState(false)
  const active = isActive || hovered

  const handleOver = (e) => {
    e.stopPropagation()
    if (!canHover) return
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }
  const handleOut = (e) => {
    e.stopPropagation()
    setHovered(false)
    document.body.style.cursor = 'auto'
  }
  const handleClick = (e) => {
    e.stopPropagation()
    if (canHover) return
    onActivate((a) => (a === index ? null : index))
  }

  return (
    <RigidBody
      ref={bodyRef}
      position={[x, y, z]}
      rotation={[rx, ry, rz]}
      colliders="cuboid"
      restitution={0.15}
      friction={0.7}
      linearDamping={0.4}
      angularDamping={0.6}
    >
      <mesh
        castShadow
        receiveShadow
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      >
        <boxGeometry args={[1.3, 1.95, 0.16]} />
        {/* Box face order: +x, -x, +y, -y, +z (front), -z (back) */}
        <meshStandardMaterial attach="material-0" color="#f3ead2" roughness={0.9} />
        <meshStandardMaterial attach="material-1" color="#f3ead2" roughness={0.9} />
        <meshStandardMaterial attach="material-2" color="#f3ead2" roughness={0.9} />
        <meshStandardMaterial attach="material-3" color="#f3ead2" roughness={0.9} />
        <meshStandardMaterial
          attach="material-4"
          map={coverTexture || null}
          color={coverTexture ? '#ffffff' : fallbackColor}
          roughness={0.55}
          emissive={active ? '#ffffff' : '#000000'}
          emissiveIntensity={active ? 0.12 : 0}
        />
        <meshStandardMaterial attach="material-5" color={fallbackColor} roughness={0.7} />
      </mesh>

      {active && (
        <Html position={[0.9, -0.5, 0.1]} distanceFactor={8} zIndexRange={[10, 0]} occlude={false}>
          <div style={{ position: 'relative', width: 106, pointerEvents: 'none' }}>
            <svg width="50" height="40" viewBox="0 0 50 40" style={{ position: 'absolute', bottom: '100%', left: -6, overflow: 'visible' }} aria-hidden="true">
              <path d="M46 4 Q 26 10 12 30" fill="none" stroke="#b8a888" strokeWidth="1.4" strokeDasharray="1 3" strokeLinecap="round" />
            </svg>
            <div style={{
              background: '#fdf9f0', border: '1px solid #ddcda3', padding: '8px 10px 9px',
              boxShadow: '2px 4px 10px rgba(36,28,16,0.35)', transform: 'rotate(4deg)',
            }}>
              <div className="rounded-full" style={{
                position: 'absolute', top: 6, left: 8, width: 6, height: 6,
                background: '#fdf9f0', border: '1px solid #b8a888',
              }} />
              <div className="font-note leading-snug" style={{ fontSize: '12px', color: '#241c10', marginBottom: 3 }}>
                {book.title}
              </div>
              <div className="font-grotesk" style={{ fontSize: '9px', color: '#6b5d46', marginBottom: 4 }}>
                {book.author}
              </div>
              <div className="font-mono" style={{ fontSize: '8px', letterSpacing: '0.04em', color: '#a85e12' }}>
                ✓ {book.finished}
              </div>
            </div>
          </div>
        </Html>
      )}
    </RigidBody>
  )
}

// The floor the books land on, and four invisible walls so a book that
// tumbles too hard doesn't slide off into the void — a shallow tray, not
// a boundless table.
function Tray({ width }) {
  const halfW = width / 2 + 0.8
  return (
    <>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, -0.1, 0]} receiveShadow>
          <boxGeometry args={[halfW * 2 + 2, 0.2, 4]} />
          <meshStandardMaterial color="#fdf9f0" transparent opacity={0} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[-halfW, 1, 0]}>
          <boxGeometry args={[0.2, 4, 4]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[halfW, 1, 0]}>
          <boxGeometry args={[0.2, 4, 4]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 1, -1.4]}>
          <boxGeometry args={[halfW * 2 + 2, 4, 0.2]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 1, 1.4]}>
          <boxGeometry args={[halfW * 2 + 2, 4, 0.2]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </RigidBody>
    </>
  )
}

export default function BookScatter3D({ books, canHover, active, onActivate }) {
  const trayWidth = useMemo(() => Math.min(9, 1.1 * books.length + 1), [books.length])

  return (
    <div style={{ height: 460, width: '100%' }}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => onActivate(null)}
      >
        <CameraRig />
        <ambientLight intensity={0.75} />
        <directionalLight position={[3, 8, 4]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
        <Suspense fallback={null}>
          <Physics gravity={[0, -9.81, 0]}>
            <Tray width={trayWidth} />
            {books.map((book, index) => (
              <PhysicsBook
                key={book.title}
                book={book}
                index={index}
                count={books.length}
                canHover={canHover}
                isActive={active === index}
                onActivate={onActivate}
              />
            ))}
          </Physics>
          <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={12} blur={2} far={4} />
        </Suspense>
      </Canvas>
    </div>
  )
}
