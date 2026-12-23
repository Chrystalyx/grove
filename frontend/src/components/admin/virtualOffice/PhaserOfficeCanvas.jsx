import React, { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import OfficeScene from './OfficeScene'

/**
 * Mounts the Phaser 3 OfficeScene inside a responsive container and bridges
 * high-frequency canvas events to React without triggering 60fps re-renders.
 */
export default function PhaserOfficeCanvas({
  isDark = false,
  inputFocused = false,
  onSceneReady,
  onSelfMove,
  onZoneChange,
  onProximityChange,
  onProximityPositions,
  onWorldLabels,
  onSeatPromptChange,
  onAvatarClick,
  onDeskClick,
  onWhiteboardClick,
  onCanvasEmptyClick,
  onZoomChange,
  onLayoutSelectionChange,
}) {
  const containerRef = useRef(null)
  const gameRef = useRef(null)
  const sceneRef = useRef(null)
  const initialIsDarkRef = useRef(isDark)
  const callbacksRef = useRef({
    onSceneReady,
    onSelfMove,
    onZoneChange,
    onProximityChange,
    onProximityPositions,
    onWorldLabels,
    onSeatPromptChange,
    onAvatarClick,
    onDeskClick,
    onWhiteboardClick,
    onCanvasEmptyClick,
    onZoomChange,
    onLayoutSelectionChange,
  })

  useEffect(() => {
    callbacksRef.current = {
      onSceneReady,
      onSelfMove,
      onZoneChange,
      onProximityChange,
      onProximityPositions,
      onWorldLabels,
      onSeatPromptChange,
      onAvatarClick,
      onDeskClick,
      onWhiteboardClick,
      onCanvasEmptyClick,
      onZoomChange,
      onLayoutSelectionChange,
    }
  })

  useEffect(() => {
    const hostEl = containerRef.current
    if (!hostEl) return undefined

    const initialDark = initialIsDarkRef.current
    const bridge = {
      isDark: initialDark,
      onSceneReady: (scene) => {
        sceneRef.current = scene
        callbacksRef.current.onSceneReady?.(scene)
      },
      onSelfMove: (payload) => callbacksRef.current.onSelfMove?.(payload),
      onZoneChange: (zone) => callbacksRef.current.onZoneChange?.(zone),
      onProximityChange: (ids) => callbacksRef.current.onProximityChange?.(ids),
      onProximityPositions: (items) => callbacksRef.current.onProximityPositions?.(items),
      onWorldLabels: (items) => callbacksRef.current.onWorldLabels?.(items),
      onSeatPromptChange: (mode) => callbacksRef.current.onSeatPromptChange?.(mode),
      onAvatarClick: (user, coords) => callbacksRef.current.onAvatarClick?.(user, coords),
      onDeskClick: (desk, coords) => callbacksRef.current.onDeskClick?.(desk, coords),
      onWhiteboardClick: () => callbacksRef.current.onWhiteboardClick?.(),
      onCanvasEmptyClick: () => callbacksRef.current.onCanvasEmptyClick?.(),
      onZoomChange: (zoom) => callbacksRef.current.onZoomChange?.(zoom),
      onLayoutSelectionChange: (sel) => callbacksRef.current.onLayoutSelectionChange?.(sel),
    }

    const sceneInstance = new OfficeScene(bridge)
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostEl,
      width: hostEl.clientWidth || 1024,
      height: hostEl.clientHeight || 640,
      backgroundColor: initialDark ? '#283d2b' : '#5e8260',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      render: {
        antialias: false,
        pixelArt: true,
        roundPixels: true,
      },
      scene: [sceneInstance],
    })

    gameRef.current = game
    sceneRef.current = sceneInstance

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0 && gameRef.current?.scale) {
          gameRef.current.scale.resize(Math.floor(width), Math.floor(height))
        }
      }
    })
    resizeObserver.observe(hostEl)

    return () => {
      resizeObserver.disconnect()
      sceneRef.current = null
      if (gameRef.current) {
        gameRef.current.destroy(true)
        gameRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setTheme(isDark)
  }, [isDark])

  useEffect(() => {
    sceneRef.current?.setInputFocused(inputFocused)
  }, [inputFocused])

  return (
    <div
      ref={containerRef}
      className="w-full h-full select-none outline-hidden"
      tabIndex={-1}
    />
  )
}
