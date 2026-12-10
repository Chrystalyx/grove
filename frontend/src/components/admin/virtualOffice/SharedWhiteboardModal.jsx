import React, { useRef, useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { PenTool, Eraser, Trash2, X } from 'lucide-react'

const BOARD_W = 960
const BOARD_H = 540

const MARKER_COLORS = [
  { id: 'ink', label: 'Ink', value: '#18181b' },
  { id: 'emerald', label: 'Emerald', value: '#10b981' },
  { id: 'blue', label: 'Sky', value: '#2563eb' },
  { id: 'rose', label: 'Rose', value: '#e11d48' },
  { id: 'amber', label: 'Amber', value: '#d97706' },
  { id: 'purple', label: 'Purple', value: '#9333ea' },
]

const BRUSH_SIZES = [2, 5, 10]

function drawStroke(ctx, stroke) {
  if (!stroke?.points || stroke.points.length < 2) return
  ctx.save()
  ctx.strokeStyle = stroke.color || '#18181b'
  ctx.lineWidth = stroke.width || 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(stroke.points[0][0], stroke.points[0][1])
  for (let i = 1; i < stroke.points.length; i += 1) {
    ctx.lineTo(stroke.points[i][0], stroke.points[i][1])
  }
  ctx.stroke()
  ctx.restore()
}

export default function SharedWhiteboardModal({
  strokes = [],
  onAddStroke,
  onClearBoard,
  onClose,
}) {
  const canvasRef = useRef(null)
  const activePointsRef = useRef([])
  const isDrawingRef = useRef(false)

  const [tool, setTool] = useState('pen') // 'pen' | 'eraser'
  const [color, setColor] = useState('#18181b')
  const [brushSize, setBrushSize] = useState(5)

  const renderAllStrokes = useCallback(
    (livePoints = null) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, BOARD_W, BOARD_H)

      // Subtle architectural dot grid
      ctx.fillStyle = '#e4e4e7'
      for (let y = 24; y < BOARD_H; y += 24) {
        for (let x = 24; x < BOARD_W; x += 24) {
          ctx.fillRect(x, y, 1.5, 1.5)
        }
      }

      strokes.forEach((stroke) => drawStroke(ctx, stroke))

      if (livePoints && livePoints.length >= 2) {
        drawStroke(ctx, {
          color: tool === 'eraser' ? '#ffffff' : color,
          width: tool === 'eraser' ? brushSize * 3 : brushSize,
          points: livePoints,
        })
      }
    },
    [strokes, tool, color, brushSize]
  )

  useEffect(() => {
    renderAllStrokes()
  }, [renderAllStrokes])

  const getBoardCoords = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = BOARD_W / rect.width
    const scaleY = BOARD_H / rect.height
    return [
      Math.round((e.clientX - rect.left) * scaleX),
      Math.round((e.clientY - rect.top) * scaleY),
    ]
  }

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    isDrawingRef.current = true
    const pt = getBoardCoords(e)
    activePointsRef.current = [pt]
  }

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return
    const pt = getBoardCoords(e)
    const pts = activePointsRef.current
    const last = pts[pts.length - 1]
    if (last && Math.hypot(pt[0] - last[0], pt[1] - last[1]) < 3) return
    pts.push(pt)
    renderAllStrokes(pts)
  }

  const finishStroke = () => {
    if (!isDrawingRef.current) return
    isDrawingRef.current = false
    const pts = activePointsRef.current
    activePointsRef.current = []
    if (pts.length >= 2) {
      onAddStroke({
        color: tool === 'eraser' ? '#ffffff' : color,
        width: tool === 'eraser' ? brushSize * 3 : brushSize,
        points: pts,
      })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-8"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-3xl bg-[#18191f] border border-white/12 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header & Drawing Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10 text-zinc-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <PenTool className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white leading-none">
                Meeting Room Whiteboard
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5 leading-none">
                Live collaborative canvas synced across the office
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Colors */}
            <div className="flex items-center gap-1 bg-white/6 px-2 py-1.5 rounded-xl">
              {MARKER_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setTool('pen')
                    setColor(c.value)
                  }}
                  style={{ backgroundColor: c.value }}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    tool === 'pen' && color === c.value
                      ? 'ring-2 ring-white scale-110'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  title={c.label}
                  aria-label={`Select ${c.label} marker`}
                />
              ))}
            </div>

            {/* Brush Size */}
            <div className="flex items-center gap-1 bg-white/6 px-2 py-1 rounded-xl">
              {BRUSH_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBrushSize(sz)}
                  className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    brushSize === sz ? 'bg-white/20 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                  title={`Brush size ${sz}px`}
                >
                  <span
                    className="rounded-full bg-current"
                    style={{ width: sz + 3, height: sz + 3 }}
                  />
                </button>
              ))}
            </div>

            {/* Eraser */}
            <button
              type="button"
              onClick={() => setTool((t) => (t === 'eraser' ? 'pen' : 'eraser'))}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                tool === 'eraser'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white/6 text-zinc-300 hover:bg-white/12'
              }`}
              title="Eraser"
              aria-label="Toggle eraser"
            >
              <Eraser className="w-4 h-4" />
            </button>

            {/* Clear All */}
            <button
              type="button"
              onClick={onClearBoard}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-medium transition-colors cursor-pointer"
              title="Clear whiteboard for everyone"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close whiteboard"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Drawing Canvas */}
        <div className="p-3 sm:p-4 bg-zinc-950/60">
          <canvas
            ref={canvasRef}
            width={BOARD_W}
            height={BOARD_H}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className="w-full aspect-video rounded-2xl bg-white shadow-inner touch-none cursor-crosshair"
          />
        </div>
      </motion.div>
    </motion.div>
  )
}
