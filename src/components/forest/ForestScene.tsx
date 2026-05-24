import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { SpeciesNode } from '@/types/types'

interface ForestSceneProps {
  nodes: SpeciesNode[]
  forestState: 'thriving' | 'healthy' | 'stressed' | 'dying'
  score: number
}

// Colour palette by forest state
const STATE_COLORS = {
  thriving: {
    foliage: [0x2d6a2d, 0x3a7d3a, 0x4a9d4a, 0x56b856, 0x68c868],
    trunk: 0x5c3d2e,
    floor: 0x2a4a1a,
    fog: 0x1a3a1a,
    sky: 0x0d2410,
    ambient: 0x2a5a2a,
    sun: 0xfff5d0,
  },
  healthy: {
    foliage: [0x4a8a3a, 0x5a9a4a, 0x6aaa5a, 0x7aba6a, 0x3a7a2a],
    trunk: 0x6b4c38,
    floor: 0x3a5a2a,
    fog: 0x2a4a2a,
    sky: 0x152e12,
    ambient: 0x3a6a3a,
    sun: 0xfff8e0,
  },
  stressed: {
    foliage: [0x7a8a5a, 0x8a9a6a, 0x6a7a4a, 0x9aaa7a, 0x5a6a3a],
    trunk: 0x7a6a5a,
    floor: 0x5a5a3a,
    fog: 0x4a4a3a,
    sky: 0x2a2a1a,
    ambient: 0x6a6a4a,
    sun: 0xf0e8c0,
  },
  dying: {
    foliage: [0x7a7a6a, 0x8a8a7a, 0x6a6a5a, 0x9a9a8a, 0x5a5a4a],
    trunk: 0x8a7a6a,
    floor: 0x5a5a4a,
    fog: 0x6a6a5a,
    sky: 0x3a3a2a,
    ambient: 0x7a7a6a,
    sun: 0xe0d8b0,
  },
}

function createTree(
  colors: (typeof STATE_COLORS)['thriving'],
  state: string,
  scale: number,
  x: number,
  z: number,
  category: 'conifer' | 'deciduous' | 'shrub' | 'groundcover' | 'unknown'
): THREE.Group {
  const group = new THREE.Group()
  const foliageColor = colors.foliage[Math.floor(Math.random() * colors.foliage.length)]
  const foliageMat = new THREE.MeshLambertMaterial({ color: foliageColor })
  const trunkMat = new THREE.MeshLambertMaterial({ color: colors.trunk })

  if (category === 'conifer') {
    // Cone stack
    const trunkH = 1.2 * scale + Math.random() * 0.6 * scale
    const trunkR = 0.06 * scale + Math.random() * 0.04 * scale
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(trunkR * 0.6, trunkR, trunkH, 6), trunkMat)
    trunk.position.y = trunkH / 2
    group.add(trunk)
    const layers = state === 'dying' ? 1 : state === 'stressed' ? 2 : 3
    for (let i = 0; i < layers; i++) {
      const coneH = (1.4 - i * 0.25) * scale + Math.random() * 0.3
      const coneR = (0.6 - i * 0.1) * scale + Math.random() * 0.15
      const cone = new THREE.Mesh(new THREE.ConeGeometry(coneR, coneH, 7), foliageMat)
      cone.position.y = trunkH + coneH / 2 + i * (coneH * 0.4)
      group.add(cone)
    }

  } else if (category === 'shrub') {
    // Low multi-sphere bush, no tall trunk
    const stubH = 0.2 * scale
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.06 * scale, stubH, 5), trunkMat)
    stub.position.y = stubH / 2
    group.add(stub)
    const bubbles = state === 'dying' ? 1 : 3
    for (let i = 0; i < bubbles; i++) {
      const r = (0.3 + Math.random() * 0.2) * scale
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 5), foliageMat)
      sphere.position.set(
        (Math.random() - 0.5) * 0.4 * scale,
        stubH + r * 0.8,
        (Math.random() - 0.5) * 0.4 * scale
      )
      group.add(sphere)
    }

  } else if (category === 'groundcover') {
    // Flat low dome
    const r = (0.4 + Math.random() * 0.2) * scale
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), foliageMat)
    dome.position.y = 0.05
    group.add(dome)

  } else {
    // deciduous / unknown — sphere canopy on trunk
    const trunkH = 1.0 * scale + Math.random() * 0.5 * scale
    const trunkR = 0.07 * scale + Math.random() * 0.04 * scale
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(trunkR * 0.5, trunkR, trunkH, 6), trunkMat)
    trunk.position.y = trunkH / 2
    group.add(trunk)
    const canopyR = (0.6 + Math.random() * 0.3) * scale
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(canopyR, 7, 6), foliageMat)
    canopy.position.y = trunkH + canopyR * 0.75
    // Flatten slightly for a natural look
    canopy.scale.y = state === 'dying' ? 0.5 : state === 'stressed' ? 0.7 : 0.85
    group.add(canopy)
    // Second smaller sphere for fullness if healthy/thriving
    if (state === 'thriving' || state === 'healthy') {
      const r2 = canopyR * 0.6
      const sphere2 = new THREE.Mesh(new THREE.SphereGeometry(r2, 6, 5), foliageMat)
      sphere2.position.set(
        (Math.random() - 0.5) * canopyR * 0.8,
        trunkH + canopyR * 1.2,
        (Math.random() - 0.5) * canopyR * 0.8
      )
      group.add(sphere2)
    }
  }

  group.position.set(x, 0, z)
  group.rotation.y = Math.random() * Math.PI * 2
  return group
}

export default function ForestScene({ nodes, forestState, score }: ForestSceneProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const animFrameRef = useRef<number>(0)

  useEffect(() => {
    if (!canvasRef.current) return
    const container = canvasRef.current
    const W = container.clientWidth
    const H = container.clientHeight

    // Scene
    const scene = new THREE.Scene()
    const colors = STATE_COLORS[forestState]
    scene.background = new THREE.Color(colors.sky)
    scene.fog = new THREE.Fog(colors.fog, 15, 60)

    // Camera
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 200)
    camera.position.set(0, 8, 20)
    camera.lookAt(0, 2, 0)

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Lights
    const ambient = new THREE.AmbientLight(colors.ambient, 0.6)
    scene.add(ambient)
    const sun = new THREE.DirectionalLight(colors.sun, 1.2)
    sun.position.set(10, 20, 10)
    sun.castShadow = true
    scene.add(sun)

    // Ground
    const groundGeo = new THREE.PlaneGeometry(80, 80)
    const groundMat = new THREE.MeshLambertMaterial({ color: colors.floor })
    const ground = new THREE.Mesh(groundGeo, groundMat)
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 5
    controls.maxDistance = 50
    controls.maxPolarAngle = Math.PI / 2.1
    controls.target.set(0, 2, 0)

    // Generate trees
    const totalSpecies = nodes.length
    const totalTrees = nodes.reduce((sum, n) => sum + n.quantity, 0)
    const maxTrees = Math.min(totalTrees, 200) // cap for performance

    let treeCount = 0
    const treeGroups: THREE.Group[] = []

    for (const node of nodes) {
      const proportion = node.quantity / Math.max(totalTrees, 1)
      const count = Math.max(1, Math.round(proportion * maxTrees))

      for (let i = 0; i < count; i++) {
        if (treeCount >= maxTrees) break
        const angle = Math.random() * Math.PI * 2
        const radius = 3 + Math.random() * 16
        const x = Math.cos(angle) * radius
        const z = Math.sin(angle) * radius
        const scale = 0.7 + Math.random() * 0.6

        const tree = createTree(colors, forestState, scale, x, z, node.category)
        scene.add(tree)
        treeGroups.push(tree)
        treeCount++
      }
    }

    // If no species yet, add placeholder sparse trees
    if (nodes.length === 0) {
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2
        const t = createTree(STATE_COLORS.dying, 'dying', 0.6, Math.cos(angle) * 8, Math.sin(angle) * 8, 'deciduous')
        scene.add(t)
        treeGroups.push(t)
      }
    }

    // Sway animation (only for thriving/healthy)
    const swayAmplitude = forestState === 'thriving' ? 0.015 : forestState === 'healthy' ? 0.008 : 0
    let time = 0

    // Resize handler
    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    // Score-based particle sparks for thriving forests
    let particles: THREE.Points | null = null
    if (score >= 80 && totalSpecies >= 4) {
      const particleGeo = new THREE.BufferGeometry()
      const count = 120
      const positions = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 32
        positions[i * 3 + 1] = Math.random() * 12
        positions[i * 3 + 2] = (Math.random() - 0.5) * 32
      }
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      const particleMat = new THREE.PointsMaterial({
        color: 0x88ff88,
        size: 0.08,
        transparent: true,
        opacity: 0.6,
      })
      particles = new THREE.Points(particleGeo, particleMat)
      scene.add(particles)
    }

    // Render loop
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate)
      time += 0.01
      if (swayAmplitude > 0) {
        treeGroups.forEach((g, i) => {
          g.rotation.z = Math.sin(time + i * 0.5) * swayAmplitude
          g.rotation.x = Math.cos(time * 0.7 + i * 0.3) * swayAmplitude * 0.5
        })
      }
      if (particles) {
        const pos = particles.geometry.attributes.position as THREE.BufferAttribute
        for (let i = 0; i < pos.count; i++) {
          pos.setY(i, pos.getY(i) + 0.01)
          if (pos.getY(i) > 14) pos.setY(i, 0)
        }
        pos.needsUpdate = true
      }
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animFrameRef.current)
      window.removeEventListener('resize', handleResize)
      controls.dispose()
      renderer.dispose()
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [nodes, forestState, score])

  return (
    <div
      ref={canvasRef}
      className="w-full h-full min-h-0"
      style={{ cursor: 'grab' }}
      title="Drag to rotate · Scroll to zoom"
    />
  )
}
