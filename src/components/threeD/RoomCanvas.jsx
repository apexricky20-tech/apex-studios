import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import {
  Box3, Color, EdgesGeometry, LineBasicMaterial, LineSegments, MathUtils, PMREMGenerator, Vector3,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildState, LOOKS } from './timeline'

// The room, drawn at any stage of being made. `view` is a ref the page writes to (no React re-render per
// frame): { p } follows the scroll story, { look, evening } shows a fixed look; `yaw` is the visitor's turn.

const CLAY = new Color('#bdb6ae')
const LINE = new Color('#ff8200')
const WARM = new Color('#ffb257')

function Studio() {
  const gl = useThree((s) => s.gl)
  const env = useMemo(() => {
    const pmrem = new PMREMGenerator(gl)
    const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
    return texture
  }, [gl])
  useEffect(() => () => env.dispose(), [env])
  return <primitive object={env} attach="environment" />
}

// Where a part goes when the room is pulled apart.
function offsetFor(name, out, i) {
  if (name.startsWith('wall-') || name === 'window' || name === 'sill') {
    const wall = name === 'wall-left' ? new Vector3(-1, 0, 0) : new Vector3(0, 0, -1)
    return wall.multiplyScalar(name.startsWith('wall-') ? 0.28 : 0.4)
  }
  if (name === 'floor') return new Vector3(0, -0.18, 0)
  if (name === 'rug') return new Vector3(0, 0.05, 0)
  return out.clone().setY(0).multiplyScalar(0.18).add(new Vector3(0, 0.16 + (i % 5) * 0.06, 0))
}

function prepare(source) {
  const scene = source.clone(true)
  scene.updateMatrixWorld(true)
  const box = new Box3().setFromObject(scene)
  const size = box.getSize(new Vector3())
  const centre = box.getCenter(new Vector3())
  const span = Math.max(size.x, size.y, size.z, 1e-6)
  const meshes = []
  scene.traverse((o) => o.isMesh && meshes.push(o))
  const parts = meshes.map((mesh, i) => {
    const middle = new Box3().setFromObject(mesh).getCenter(new Vector3())
    const out = middle.clone().sub(centre).divideScalar(span)
    const name = mesh.name || mesh.parent?.name || ''
    const material = mesh.material.clone()
    material.transparent = true
    mesh.material = material
    const lines = new LineSegments(
      new EdgesGeometry(mesh.geometry, 25),
      new LineBasicMaterial({ color: LINE, transparent: true, depthWrite: false }),
    )
    // The lines ride with the part but stay visible while its surface is hidden.
    mesh.parent.add(lines)
    lines.position.copy(mesh.position)
    lines.quaternion.copy(mesh.quaternion)
    lines.scale.copy(mesh.scale)
    return {
      name,
      mesh,
      lines,
      material,
      middle,
      home: mesh.position.clone(),
      away: offsetFor(name, out, i).multiplyScalar(span),
      color: material.color.clone(),
      emissive: material.emissive.clone(),
      glow: material.emissiveIntensity,
      lamp: name.startsWith('lamp-shade'),
      wall: name.startsWith('wall-') ? middle.clone().sub(centre).setY(0).normalize() : null,
    }
  })
  return { scene, parts, centre, k: 1.8 / span }
}

function Room({ viewRef }) {
  const gltf = useLoader(GLTFLoader, '/models/room.glb')
  const room = useMemo(() => prepare(gltf.scene), [gltf])
  const group = useRef(null)
  const sun = useRef(null)
  const lamps = useRef([])
  const now = useRef(null)

  useEffect(
    () => () =>
      room.parts.forEach((part) => {
        part.lines.geometry.dispose()
        part.lines.material.dispose()
        part.material.dispose()
      }),
    [room],
  )

  useFrame(({ camera, scene, size }, delta) => {
    const v = viewRef.current
    const n = room.parts.length
    // Ease towards the target so button presses and coarse scroll wheels both glide.
    const k = !now.current ? 1 : 1 - Math.exp(-delta * 9)
    now.current ??= room.parts.map(() => ({ solid: 0, apart: 0, finish: 0, lines: 0 }))
    let evening = 0
    let spread = 0
    const yaw = -0.65 + v.yaw + (v.look ? 0 : v.p * 0.5)
    group.current.rotation.y = MathUtils.lerp(group.current.rotation.y, yaw, k)
    const turned = group.current.rotation.y

    room.parts.forEach((part, i) => {
      const target = v.look ? LOOKS[v.look] : buildState(v.p, i, n)
      const c = now.current[i]
      for (const key in c) c[key] = MathUtils.lerp(c[key], target[key], k)
      evening = v.look ? (v.evening ? 1 : 0) : target.evening
      spread = Math.max(spread, c.apart)

      part.mesh.position.copy(part.home).addScaledVector(part.away, c.apart)
      part.lines.position.copy(part.mesh.position)
      // Walls between the viewer and the room are cut away.
      const blocks = part.wall && part.wall.z * Math.cos(turned) - part.wall.x * Math.sin(turned) >= 0.15
      const followsBack = (part.name === 'window' || part.name === 'sill') && Math.cos(turned) <= -0.15
      const hidden = blocks || followsBack
      part.mesh.visible = !hidden && c.solid > 0.01
      part.lines.visible = !hidden && c.lines > 0.01
      part.lines.material.opacity = c.lines

      part.material.opacity = c.solid
      part.material.depthWrite = c.solid > 0.5
      part.material.color.copy(CLAY).lerp(part.color, c.finish)
      if (part.lamp) {
        part.material.emissive.copy(part.emissive).lerp(WARM, evening)
        part.material.emissiveIntensity = part.glow * c.finish * (1 - evening) + 2.4 * evening
      } else {
        part.material.emissiveIntensity = part.glow * c.finish * (1 - 0.7 * evening)
      }
    })

    scene.environmentIntensity = 1 - 0.82 * evening
    sun.current.intensity = 1.4 * (1 - 0.85 * evening)
    lamps.current.forEach((light) => light && (light.intensity = 1.6 * evening))

    // Pull the camera back on narrow stages, and while the parts are spread out.
    const back = Math.max(1, 1.15 / (size.width / size.height)) * (1 + 0.28 * spread)
    camera.position.set(0, 1.9 * back, 3.8 * back)
    camera.lookAt(0, 0, 0)
  })

  const lampParts = room.parts.filter((part) => part.lamp)
  return (
    <>
      <directionalLight ref={sun} position={[3, 4, 2]} intensity={1.4} />
      <group ref={group} scale={room.k} rotation-y={-0.65}>
        <group position={[-room.centre.x, -room.centre.y, -room.centre.z]}>
          <primitive object={room.scene} />
          {lampParts.map((part, i) => (
            <pointLight
              key={part.name}
              ref={(el) => (lamps.current[i] = el)}
              position={part.middle}
              color={WARM}
              intensity={0}
              decay={1.6}
            />
          ))}
        </group>
      </group>
    </>
  )
}

export default function RoomCanvas({ viewRef, visible, tier, label, className = '' }) {
  const drag = useRef(null)
  const turn = (by) => (viewRef.current.yaw += by)
  return (
    <div
      role="img"
      aria-label={`${label}. Drag sideways, or use the left and right arrow keys, to turn it.`}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId)
        drag.current = e.clientX
      }}
      onPointerMove={(e) => {
        if (drag.current === null) return
        turn((e.clientX - drag.current) * 0.008)
        drag.current = e.clientX
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        turn(e.key === 'ArrowLeft' ? -0.25 : 0.25)
      }}
      className={`cursor-grab touch-pan-y active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-amber ${className}`}
    >
      <Canvas
        dpr={tier > 1 ? [1, 1.75] : [1, 1.25]}
        camera={{ position: [0, 1.9, 3.8], fov: 38 }}
        frameloop={visible ? 'always' : 'never'}
        gl={{ alpha: true, antialias: true }}
      >
        <Studio />
        <Room viewRef={viewRef} />
      </Canvas>
    </div>
  )
}
