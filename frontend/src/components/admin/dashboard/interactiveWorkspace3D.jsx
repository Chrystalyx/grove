import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Sun,
  Moon,
  Users,
  Server,
  Coffee,
  X,
  ExternalLink,
  Sparkles,
  ChevronRight,
  Eye,
} from 'lucide-react'
import gsap from 'gsap'

export default function InteractiveWorkspace3D({ onNavigate = () => {} }) {
  const mountRef = useRef(null)
  const sceneRef = useRef(null)
  const rendererRef = useRef(null)
  const cameraRef = useRef(null)
  const animFrameRef = useRef(null)
  const interactablesRef = useRef([])

  // State
  const [viewMode, setViewMode] = useState('tycoon') // 'tycoon' | 'step-inside'
  const [isNightMode, setIsNightMode] = useState(false)
  const [activeSpeechBubble, setActiveSpeechBubble] = useState({
    visible: true,
    name: 'Shiro (Mascot)',
    status: 'Resting • sprint tasks completed 🎉',
    x: 0,
    y: 0,
    targetMesh: null,
  })
  const [selectedZone, setSelectedZone] = useState(null)
  const [hoveredObject, setHoveredObject] = useState(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const width = container.clientWidth
    const height = container.clientHeight || 520

    // 1. Scene
    const scene = new THREE.Scene()
    sceneRef.current = scene
    scene.background = new THREE.Color(isNightMode ? 0x09090b : 0xf4f4f5)

    // 2. Camera (Isometric Orthographic style via standard Perspective camera with high focal distance)
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000)
    cameraRef.current = camera
    camera.position.set(24, 22, 24)
    camera.lookAt(0, 0, 0)

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    rendererRef.current = renderer
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(
      isNightMode ? 0x27272a : 0xffffff,
      isNightMode ? 1.2 : 1.8,
    )
    scene.add(ambientLight)

    const mainLight = new THREE.DirectionalLight(0xffffff, isNightMode ? 1.0 : 2.0)
    mainLight.position.set(18, 30, 14)
    mainLight.castShadow = true
    mainLight.shadow.mapSize.width = 2048
    mainLight.shadow.mapSize.height = 2048
    mainLight.shadow.camera.near = 0.5
    mainLight.shadow.camera.far = 100
    mainLight.shadow.camera.left = -25
    mainLight.shadow.camera.right = 25
    mainLight.shadow.camera.top = 25
    mainLight.shadow.camera.bottom = -25
    mainLight.shadow.bias = -0.0005
    scene.add(mainLight)

    // Cyber LED Accent Lights for Basement
    const serverBlueLight = new THREE.PointLight(0x06b6d4, 3, 15)
    serverBlueLight.position.set(-2, -4.5, 0)
    scene.add(serverBlueLight)

    const serverGreenLight = new THREE.PointLight(0x10b981, 2.5, 12)
    serverGreenLight.position.set(2, -4.5, -2)
    scene.add(serverGreenLight)

    // Array of interactable 3D meshes
    const interactables = []
    interactablesRef.current = interactables

    // ==========================================
    // 3D GEOMETRY CONSTRUCTION
    // ==========================================

    // Materials
    const floorMat = new THREE.MeshStandardMaterial({
      color: isNightMode ? 0x18181b : 0xfcfcfc,
      roughness: 0.3,
    })
    const slabEdgeMat = new THREE.MeshStandardMaterial({
      color: isNightMode ? 0x27272a : 0xe4e4e7,
      roughness: 0.5,
    })
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      roughness: 0.1,
      transmission: 0.8,
    })
    const woodDeskMat = new THREE.MeshStandardMaterial({
      color: isNightMode ? 0x3f3f46 : 0xd4a373,
      roughness: 0.4,
    })
    const techBlackMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.2,
    })
    const basementFloorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.6,
    })

    // --- FLOOR 1: UPPER PLATFORM (Office & Workspaces) ---
    const upperFloorGroup = new THREE.Group()
    scene.add(upperFloorGroup)

    const upperSlab = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.8, 16),
      floorMat,
    )
    upperSlab.position.set(0, 0, 0)
    upperSlab.receiveShadow = true
    upperFloorGroup.add(upperSlab)

    // Perimeter white border rails
    const railMat = new THREE.MeshStandardMaterial({ color: 0xffffff })
    const railFront = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.3, 0.2), railMat)
    railFront.position.set(0, 0.55, 8.1)
    upperFloorGroup.add(railFront)

    const railBack = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.3, 0.2), railMat)
    railBack.position.set(0, 0.55, -8.1)
    upperFloorGroup.add(railBack)

    // --- FLOOR 2: BASEMENT LEVEL ("THE STUDIO" / DATACENTER) ---
    const basementGroup = new THREE.Group()
    scene.add(basementGroup)

    const basementSlab = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.8, 12),
      basementFloorMat,
    )
    basementSlab.position.set(-1, -6.5, 0)
    basementSlab.receiveShadow = true
    basementGroup.add(basementSlab)

    // Basement back walls
    const basementWall = new THREE.Mesh(
      new THREE.BoxGeometry(16, 4.5, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x090d16 }),
    )
    basementWall.position.set(-1, -4.2, -6)
    basementGroup.add(basementWall)

    // Staircase connecting floors
    const stairsGroup = new THREE.Group()
    scene.add(stairsGroup)
    for (let i = 0; i < 11; i++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.5, 0.7),
        slabEdgeMat,
      )
      step.position.set(9.5, -0.2 - i * 0.58, 6.5 - i * 0.7)
      step.receiveShadow = true
      stairsGroup.add(step)
    }

    // --- ZONE 1: WORKSTATIONS (Center of Upper Floor) ---
    const rugsColors = [0xfef08a, 0xe9d5ff, 0xa7f3d0, 0xfbcfe8]
    const deskPositions = [
      { x: -5, z: -1, rugColor: rugsColors[0], dev: 'Alex Morgan', task: 'Reviewing PR #42 & Sprint Board' },
      { x: -1, z: -1, rugColor: rugsColors[1], dev: 'Rizky Pratama', task: 'Deploying Grove Core v2.4' },
      { x: 3, z: -1, rugColor: rugsColors[2], dev: 'Budi Santoso', task: 'Optimizing Redis Cache latency' },
      { x: -3, z: 2.5, rugColor: rugsColors[3], dev: 'Elena Rostova', task: 'Figma Token sync & UI polish' },
    ]

    deskPositions.forEach((pos) => {
      // Rug under desk
      const rug = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.4),
        new THREE.MeshStandardMaterial({ color: pos.rugColor, roughness: 0.8 }),
      )
      rug.rotation.x = -Math.PI / 2
      rug.position.set(pos.x, 0.41, pos.z)
      upperFloorGroup.add(rug)

      // Desk tabletop
      const desk = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.1, 1.3),
        woodDeskMat,
      )
      desk.position.set(pos.x, 1.2, pos.z)
      desk.castShadow = true
      desk.receiveShadow = true
      desk.userData = {
        name: `Workstation: ${pos.dev}`,
        status: pos.task,
        zone: 'Engineering Desk',
        type: 'dev-desk',
      }
      upperFloorGroup.add(desk)
      interactables.push(desk)

      // Desk legs
      ;[
        [-1.1, -0.55],
        [1.1, -0.55],
        [-1.1, 0.55],
        [1.1, 0.55],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, 0.8),
          techBlackMat,
        )
        leg.position.set(pos.x + lx, 0.8, pos.z + lz)
        upperFloorGroup.add(leg)
      })

      // Computer Monitor
      const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.6, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.4,
        }),
      )
      monitor.position.set(pos.x, 1.6, pos.z - 0.35)
      upperFloorGroup.add(monitor)

      // Chair
      const chair = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.1, 12),
        new THREE.MeshStandardMaterial({ color: 0x334155 }),
      )
      chair.position.set(pos.x, 0.9, pos.z + 0.5)
      upperFloorGroup.add(chair)
    })

    // --- ZONE 2: COFFEE BAR & PING PONG (Bottom Left) ---
    // Bar Counter
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 1.2, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.3 }),
    )
    bar.position.set(-7, 1.0, 5)
    bar.castShadow = true
    bar.userData = {
      name: 'Coffee & Break Bar',
      status: 'Fresh Espresso • Team Resting',
      zone: 'Lounge',
      type: 'coffee',
    }
    upperFloorGroup.add(bar)
    interactables.push(bar)

    // Ping Pong Table
    const pingPong = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.1, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x059669 }),
    )
    pingPong.position.set(-1.5, 0.95, 4.8)
    pingPong.castShadow = true
    pingPong.userData = {
      name: 'Ping Pong Arena',
      status: 'Break session • 11 - 9 match',
      zone: 'Recreation',
      type: 'pingpong',
    }
    upperFloorGroup.add(pingPong)
    interactables.push(pingPong)

    // Ping pong net
    const net = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.25, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xffffff }),
    )
    net.position.set(-1.5, 1.1, 4.8)
    upperFloorGroup.add(net)

    // --- ZONE 3: MEETING & SPRINT PLANNING (Top Right) ---
    const confTable = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.12, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.2 }),
    )
    confTable.position.set(6.5, 1.15, -4.5)
    confTable.castShadow = true
    confTable.userData = {
      name: 'Sprint Planning Room',
      status: 'Next Release Grooming • 14 Tasks',
      zone: 'Meeting Area',
      type: 'meeting',
    }
    upperFloorGroup.add(confTable)
    interactables.push(confTable)

    // Presentation whiteboard with chart on wall
    const whiteboard = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.8, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x10b981,
        emissiveIntensity: 0.15,
      }),
    )
    whiteboard.position.set(6.5, 2.6, -7.8)
    upperFloorGroup.add(whiteboard)

    // --- BASEMENT: SERVER ROOM RACKS & CONSOLES ("THE STUDIO") ---
    const serverRacks = [-4, -1, 2]
    serverRacks.forEach((rx, idx) => {
      const rack = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 3.2, 1.2),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          roughness: 0.3,
          metalness: 0.7,
        }),
      )
      rack.position.set(rx, -4.5, -3.5)
      rack.castShadow = true
      rack.userData = {
        name: `Server Rack #0${idx + 1} (Cluster SG)`,
        status: 'Online • 99.98% Uptime • 0 Errors',
        zone: 'Datacenter NOC',
        type: 'server',
      }
      basementGroup.add(rack)
      interactables.push(rack)

      // Pulsing LED panel on rack
      const ledPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(1.2, 0.2),
        new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0x06b6d4 : 0x10b981,
        }),
      )
      ledPanel.position.set(rx, -3.6, -2.88)
      basementGroup.add(ledPanel)
    })

    // NOC Central Monitor Desk
    const nocDesk = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a }),
    )
    nocDesk.position.set(-1, -5.7, 1)
    nocDesk.userData = {
      name: 'NOC Terminal & Telemetry Gateway',
      status: 'Live packet stream active • 42ms avg ping',
      zone: 'Datacenter NOC',
      type: 'noc',
    }
    basementGroup.add(nocDesk)
    interactables.push(nocDesk)

    // Multi-screen array on NOC desk
    const nocScreen = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.8, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x0284c7 }),
    )
    nocScreen.position.set(-1, -4.9, 0.8)
    basementGroup.add(nocScreen)

    // --- CHARACTERS / MASCOT ---
    // Shiro the Mascot character (resting near workstations)
    const shiroGroup = new THREE.Group()
    shiroGroup.position.set(-3.5, 0.7, 0)
    upperFloorGroup.add(shiroGroup)

    const shiroBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e1b4b }),
    )
    shiroBody.position.y = 0.35
    shiroBody.castShadow = true
    shiroGroup.add(shiroBody)

    const shiroHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x312e81 }),
    )
    shiroHead.position.y = 0.8
    shiroHead.castShadow = true
    shiroGroup.add(shiroHead)

    // Interactive target hit box for Shiro
    const shiroHitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 1.4),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }),
    )
    shiroHitbox.position.y = 0.7
    shiroHitbox.userData = {
      name: 'Shiro (Grove Dev Mascot)',
      status: 'Resting • sprint tasks finished 🎉',
      zone: 'Break Lounge',
      type: 'character',
    }
    shiroGroup.add(shiroHitbox)
    interactables.push(shiroHitbox)

    // Set initial speech bubble to point to Shiro
    setActiveSpeechBubble({
      visible: true,
      name: 'Shiro',
      status: 'Resting • all sprint tasks completed',
      targetMesh: shiroGroup,
      x: width * 0.36,
      y: height * 0.42,
    })

    // ==========================================
    // INTERACTION & MOUSE HANDLING
    // ==========================================
    let isDragging = false
    let prevMouseX = 0
    let prevMouseY = 0
    let spherical = {
      radius: camera.position.distanceTo(new THREE.Vector3(0, 0, 0)),
      theta: Math.atan2(camera.position.x, camera.position.z),
      phi: Math.acos(camera.position.y / camera.position.distanceTo(new THREE.Vector3(0, 0, 0))),
    }

    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()

    const onMouseDown = (e) => {
      isDragging = true
      prevMouseX = e.clientX
      prevMouseY = e.clientY
    }

    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect()
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

      if (isDragging) {
        const deltaX = e.clientX - prevMouseX
        const deltaY = e.clientY - prevMouseY
        prevMouseX = e.clientX
        prevMouseY = e.clientY

        spherical.theta -= deltaX * 0.007
        spherical.phi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, spherical.phi - deltaY * 0.007))

        camera.position.x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta)
        camera.position.y = spherical.radius * Math.cos(spherical.phi)
        camera.position.z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta)
        camera.lookAt(0, -1, 0)
      } else {
        // Raycasting for hover
        raycaster.setFromCamera(mouse, camera)
        const intersects = raycaster.intersectObjects(interactables, false)

        if (intersects.length > 0) {
          container.style.cursor = 'pointer'
          setHoveredObject(intersects[0].object.userData)
        } else {
          container.style.cursor = 'default'
          setHoveredObject(null)
        }
      }
    }

    const onMouseUp = () => {
      isDragging = false
    }

    const onWheel = (e) => {
      e.preventDefault()
      spherical.radius = Math.max(16, Math.min(48, spherical.radius + e.deltaY * 0.02))
      camera.position.x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta)
      camera.position.y = spherical.radius * Math.cos(spherical.phi)
      camera.position.z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta)
      camera.lookAt(0, -1, 0)
    }

    const onClick = (e) => {
      const rect = container.getBoundingClientRect()
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

      raycaster.setFromCamera(mouse, camera)
      const intersects = raycaster.intersectObjects(interactables, false)

      if (intersects.length > 0) {
        const hit = intersects[0]
        const data = hit.object.userData
        setSelectedZone(data)

        // Show floating speech bubble at object's screen position
        const screenPos = new THREE.Vector3()
        hit.object.getWorldPosition(screenPos)
        screenPos.y += 0.8
        screenPos.project(camera)

        const sx = (screenPos.x * 0.5 + 0.5) * rect.width
        const sy = (-(screenPos.y * 0.5) + 0.5) * rect.height

        setActiveSpeechBubble({
          visible: true,
          name: data.name,
          status: data.status,
          x: sx,
          y: sy,
          targetMesh: hit.object,
        })
      }
    }

    container.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    container.addEventListener('wheel', onWheel, { passive: false })
    container.addEventListener('click', onClick)

    // Resize Handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return
      const w = container.clientWidth
      const h = container.clientHeight || 520
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    // Render Animation Loop
    let clock = new THREE.Clock()
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Subtle breathing idle animation for mascot
      if (shiroGroup) {
        shiroGroup.position.y = 0.7 + Math.sin(t * 3) * 0.05
      }

      // Gentle LED pulse for server racks
      serverBlueLight.intensity = 2.5 + Math.sin(t * 2) * 0.8
      serverGreenLight.intensity = 2.0 + Math.cos(t * 2.5) * 0.6

      renderer.render(scene, camera)
    }
    animate()

    // Cleanup
    return () => {
      cancelAnimationFrame(animFrameRef.current)
      container.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      container.removeEventListener('wheel', onWheel)
      container.removeEventListener('click', onClick)
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
    }
  }, [isNightMode])

  // Camera preset transitions (Tycoon view vs Step inside)
  const handleSetViewMode = (mode) => {
    setViewMode(mode)
    if (!cameraRef.current) return

    if (mode === 'tycoon') {
      gsap.to(cameraRef.current.position, {
        x: 24,
        y: 22,
        z: 24,
        duration: 1.0,
        ease: 'power2.inOut',
        onUpdate: () => cameraRef.current.lookAt(0, 0, 0),
      })
    } else {
      // Step inside / closer look
      gsap.to(cameraRef.current.position, {
        x: 10,
        y: 9,
        z: 14,
        duration: 1.0,
        ease: 'power2.inOut',
        onUpdate: () => cameraRef.current.lookAt(0, 0.5, 0),
      })
    }
  }

  const handleResetCamera = () => {
    handleSetViewMode('tycoon')
  }

  return (
    <div className="relative rounded-3xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 shadow-xs select-none">
      {/* 3D WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-[460px] sm:h-[540px] focus:outline-hidden"
      />

      {/* Floating Top Nav / Tycoon View Switcher (Matches User Reference Image) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 p-1 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-lg text-xs font-semibold">
        <button
          type="button"
          onClick={() => handleSetViewMode('tycoon')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition-all ${
            viewMode === 'tycoon'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-xs bg-current inline-block" />
          <span>Tycoon View</span>
        </button>

        <button
          type="button"
          onClick={() => handleSetViewMode('step-inside')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition-all ${
            viewMode === 'step-inside'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          <span>↳</span>
          <span>Step Inside</span>
        </button>
      </div>

      {/* Quick Corner Controls: Reset, Night Mode, Instructions */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsNightMode(!isNightMode)}
          className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800 shadow-md text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
          title={isNightMode ? 'Switch to Office Day' : 'Switch to Cyber Night'}
        >
          {isNightMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={handleResetCamera}
          className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800 shadow-md text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
          title="Reset Camera Angle"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive Speech Bubble Callout (Like Shiro in Reference Image) */}
      {activeSpeechBubble.visible && (
        <div
          style={{
            left: `${Math.max(12, Math.min(85, (activeSpeechBubble.x / 800) * 100))}%`,
            top: `${Math.max(15, Math.min(75, (activeSpeechBubble.y / 500) * 100))}%`,
          }}
          className="absolute z-20 -translate-x-1/2 -translate-y-full mb-3 pointer-events-auto animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="relative p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800 shadow-xl max-w-xs text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                {activeSpeechBubble.name}
              </span>
              <button
                type="button"
                onClick={() => setActiveSpeechBubble({ ...activeSpeechBubble, visible: false })}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
              {activeSpeechBubble.status}
            </p>
            {/* Pointer notch */}
            <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-4 h-4 rotate-45 bg-white dark:bg-zinc-900 border-r border-b border-zinc-200 dark:border-zinc-800" />
          </div>
        </div>
      )}

      {/* Bottom Floor Legend & Shortcuts Bar */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Floor Indicator Badges */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800 shadow-md text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Floor 1: Dev Workstations & Lounge</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800 shadow-md text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>Floor -1: Datacenter NOC & Studio</span>
          </div>
        </div>

        {/* Hover / Click Hint */}
        <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs pointer-events-auto">
          {hoveredObject ? (
            <span className="text-zinc-900 dark:text-white font-semibold">
              Click to inspect: {hoveredObject.name}
            </span>
          ) : (
            <span>💡 Drag to rotate • Scroll to zoom • Click objects to inspect</span>
          )}
        </div>
      </div>

      {/* Selected Zone Inspector Modal / Drawer */}
      {selectedZone && (
        <div className="absolute bottom-16 right-4 z-40 w-80 p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl animate-in slide-in-from-bottom-3 duration-200 text-xs">
          <div className="flex items-center justify-between pb-2.5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                {selectedZone.name}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setSelectedZone(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            <div>
              <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                Current Activity
              </span>
              <p className="text-zinc-800 dark:text-zinc-200 font-semibold mt-0.5">
                {selectedZone.status}
              </p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                Workspace Zone
              </span>
              <p className="text-zinc-600 dark:text-zinc-400 font-medium">
                {selectedZone.zone}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onNavigate('workspace')
                setSelectedZone(null)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-semibold text-xs hover:opacity-90 transition-opacity"
            >
              <span>Open Workspaces</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] text-zinc-400">Grove IT 3D View</span>
          </div>
        </div>
      )}
    </div>
  )
}
