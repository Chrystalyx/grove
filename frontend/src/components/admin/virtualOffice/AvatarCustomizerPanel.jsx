import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  X,
  Undo2,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  RotateCw,
} from 'lucide-react'
import {
  CHAR_GRID_W,
  CHAR_GRID_H,
  SKIN_PALETTE,
  EYE_PALETTE,
  HAIR_PALETTE,
  OUTFIT_PALETTE,
  HAIR_STYLES,
  OUTFIT_STYLES,
  FACE_EXTRAS,
  GLASSES_STYLES,
  HAT_STYLES,
  GLOVES_STYLES,
  BAG_STYLES,
  READY_MADE_CHARACTERS,
  normalizeAppearance,
  drawCharacterToContext,
  createRandomAppearance,
} from './characterSpriteEngine'

const MAIN_TABS = [
  { id: 'characters', label: 'Characters' },
  { id: 'skin', label: 'Skin' },
  { id: 'hair', label: 'Hair' },
  { id: 'outfit', label: 'Outfit' },
  { id: 'extras', label: 'Extras' },
]

const EXTRAS_SUBTABS = [
  { id: 'face', label: 'Face', field: 'faceExtra', options: FACE_EXTRAS },
  { id: 'glasses', label: 'Glasses', field: 'glasses', options: GLASSES_STYLES },
  { id: 'hat', label: 'Hat', field: 'hat', options: HAT_STYLES },
  { id: 'gloves', label: 'Gloves', field: 'gloves', options: GLOVES_STYLES },
  { id: 'bag', label: 'Bag', field: 'bag', options: BAG_STYLES },
]

const PREVIEW_MODES = ['Walk', 'Idle', 'Sit']
const DIRECTIONS = ['down', 'left', 'up', 'right']

/**
 * Crisp integer-scaled HTML5 Canvas pixel sprite renderer.
 * Supports full-body view or cropped head/portrait zoom for Hair/Extras thumbnails.
 */
function PixelCharacterCanvas({
  appearance,
  direction = 'down',
  step = 0,
  isSitting = false,
  scale = 4,
  cropHead = false,
  className = '',
}) {
  const canvasRef = useRef(null)
  const width = CHAR_GRID_W * scale
  const height = (cropHead ? 16 : CHAR_GRID_H) * scale

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, width, height)
    drawCharacterToContext(ctx, appearance, {
      direction,
      step,
      isSitting,
      scale,
      offsetX: 0,
      offsetY: cropHead ? scale : 0,
    })
  }, [appearance, direction, step, isSitting, scale, cropHead, width, height])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ imageRendering: 'pixelated' }}
      className={className}
    />
  )
}

function ColorSwatchRow({ label, palette, selectedHex, onSelect }) {
  return (
    <div className="space-y-2.5">
      <p className="text-xs font-semibold text-zinc-200">{label}</p>
      <div className="flex flex-wrap items-center gap-2.5">
        {palette.map((item) => {
          const isActive = selectedHex === item.hex
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.hex)}
              title={item.label}
              aria-label={`${label}: ${item.label}`}
              style={{ backgroundColor: item.css }}
              className={`w-8 h-8 rounded-full transition-transform cursor-pointer border border-black/30 ${
                isActive
                  ? 'ring-2 ring-white ring-offset-2 ring-offset-[#141519] scale-110'
                  : 'hover:scale-108 opacity-92 hover:opacity-100'
              }`}
            />
          )
        })}
      </div>
    </div>
  )
}

export default function AvatarCustomizerPanel({
  appearance,
  onChangeAppearance,
  onClose,
}) {
  const [initialNormalized] = useState(() => normalizeAppearance(appearance))
  const [draft, setDraft] = useState(() => normalizeAppearance(appearance))
  const [history, setHistory] = useState([])
  const [activeTab, setActiveTab] = useState('characters')
  const [extrasSubTab, setExtrasSubTab] = useState('hat')

  // Live animated studio preview state
  const [modeIdx, setModeIdx] = useState(0) // 0 = Walk, 1 = Idle, 2 = Sit
  const [dirIdx, setDirIdx] = useState(0) // 0 = down, 1 = left, 2 = up, 3 = right
  const [walkStep, setWalkStep] = useState(0)

  const previewMode = PREVIEW_MODES[modeIdx]
  const previewDir = DIRECTIONS[dirIdx]

  useEffect(() => {
    if (previewMode !== 'Walk') return undefined
    const timer = window.setInterval(() => {
      setWalkStep((s) => (s + 1) % 4)
    }, 220)
    return () => window.clearInterval(timer)
  }, [previewMode])

  const commitDraft = (next) => {
    setHistory((prev) => [...prev.slice(-19), draft])
    setDraft(next)
  }

  const updateField = (field, value) => {
    commitDraft({ ...draft, [field]: value })
  }

  const handleUndo = () => {
    if (history.length > 0) {
      const previous = history[history.length - 1]
      setHistory((prev) => prev.slice(0, -1))
      setDraft(previous)
    } else {
      setDraft(initialNormalized)
    }
  }

  const handleRandomize = () => {
    commitDraft(createRandomAppearance())
  }

  const handleSave = () => {
    onChangeAppearance?.(draft)
    onClose?.()
  }

  const activeExtrasGroup =
    EXTRAS_SUBTABS.find((t) => t.id === extrasSubTab) || EXTRAS_SUBTABS[0]

  const isPresetMatch = (presetApp) =>
    draft.skinHex === presetApp.skinHex &&
    draft.hairStyle === presetApp.hairStyle &&
    draft.hairHex === presetApp.hairHex &&
    draft.outfitStyle === presetApp.outfitStyle &&
    draft.outfitHex === presetApp.outfitHex &&
    draft.hat === presetApp.hat &&
    draft.glasses === presetApp.glasses

  return (
    <motion.div
      key="panel-customize-studio"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={onClose}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-[2px]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[900px] h-[min(610px,88vh)] rounded-[24px] bg-[#141519] border border-white/10 text-zinc-100 shadow-[0_28px_80px_rgba(0,0,0,0.68)] flex flex-col sm:flex-row overflow-hidden"
      >
        {/* LEFT: Live Animated Studio Stage */}
        <div className="relative w-full sm:w-[340px] h-[220px] sm:h-auto shrink-0 bg-[#1a1b1f] border-b sm:border-b-0 sm:border-r border-white/8 flex flex-col items-center justify-end overflow-hidden select-none">
          {/* Top-left subtle direction rotate button */}
          <button
            type="button"
            onClick={() => setDirIdx((i) => (i + 1) % DIRECTIONS.length)}
            className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/12 border border-white/10 text-[11px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
            title="Putar arah karakter"
          >
            <RotateCw className="w-3 h-3" />
            <span className="capitalize">{previewDir === 'down' ? 'Front' : previewDir === 'up' ? 'Back' : previewDir}</span>
          </button>

          {/* Studio Dark Grid Floor (bottom 45%) */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[44%] border-t border-white/[0.07]"
            style={{
              backgroundColor: '#212328',
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)',
              backgroundSize: '26px 14px',
            }}
          />

          {/* Character & Soft Ground Shadow */}
          <div className="relative z-10 flex flex-col items-center mb-14 sm:mb-24">
            <div className="relative flex flex-col items-center">
              <PixelCharacterCanvas
                appearance={draft}
                direction={previewDir}
                step={previewMode === 'Walk' ? walkStep : 0}
                isSitting={previewMode === 'Sit'}
                scale={8}
                className="w-[104px] h-[156px] sm:w-[128px] sm:h-[192px] drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
              />
              {/* Soft elliptical ground shadow */}
              <div
                aria-hidden
                className="-mt-3 w-28 sm:w-32 h-5 rounded-full bg-black/55 border border-white/[0.06] shadow-[0_0_16px_rgba(0,0,0,0.7)]"
              />
            </div>
          </div>

          {/* Bottom Preview Pose Switcher (< Walk | Idle | Sit >) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-3 py-1.5 rounded-full bg-[#111216]/92 border border-white/10 shadow-xl">
            <button
              type="button"
              onClick={() =>
                setModeIdx((i) => (i - 1 + PREVIEW_MODES.length) % PREVIEW_MODES.length)
              }
              className="p-0.5 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Previous animation mode"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="min-w-[44px] text-center text-xs font-semibold text-white">
              {previewMode}
            </span>
            <button
              type="button"
              onClick={() => setModeIdx((i) => (i + 1) % PREVIEW_MODES.length)}
              className="p-0.5 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Next animation mode"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* RIGHT: Tabbed Modular Customizer */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Top Navigation Tabs */}
          <div className="flex items-center justify-between px-5 pt-4 border-b border-white/8 shrink-0">
            <div className="flex items-center gap-5 overflow-x-auto [scrollbar-width:none]">
              {MAIN_TABS.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative pb-3 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                    {isActive && (
                      <motion.span
                        layoutId="vo-avatar-tab-underline"
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white"
                      />
                    )}
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 -mt-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/8 transition-colors cursor-pointer shrink-0"
              aria-label="Close character studio"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.16)_transparent]">
            {activeTab === 'characters' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-zinc-200">Ready-made</p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {READY_MADE_CHARACTERS.map((preset) => {
                    const selected = isPresetMatch(preset.appearance)
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => commitDraft({ ...preset.appearance })}
                        className="group flex flex-col items-center gap-1.5 cursor-pointer outline-none"
                      >
                        <div
                          className={`w-full aspect-[4/5] rounded-2xl flex items-center justify-center transition-all ${
                            selected
                              ? 'bg-white/12 ring-1.5 ring-white'
                              : 'bg-[#1c1d22] group-hover:bg-[#24262e] border border-white/[0.05]'
                          }`}
                        >
                          <PixelCharacterCanvas
                            appearance={preset.appearance}
                            scale={3}
                            className="w-[48px] h-[72px]"
                          />
                        </div>
                        <span
                          className={`text-[11px] font-medium truncate max-w-full ${
                            selected ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'
                          }`}
                        >
                          {preset.name}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {activeTab === 'skin' && (
              <div className="space-y-6">
                <ColorSwatchRow
                  label="Skin"
                  palette={SKIN_PALETTE}
                  selectedHex={draft.skinHex}
                  onSelect={(hex) => updateField('skinHex', hex)}
                />
                <ColorSwatchRow
                  label="Eyes"
                  palette={EYE_PALETTE}
                  selectedHex={draft.eyeHex}
                  onSelect={(hex) => updateField('eyeHex', hex)}
                />
              </div>
            )}

            {activeTab === 'hair' && (
              <div className="space-y-5">
                <ColorSwatchRow
                  label="Colour"
                  palette={HAIR_PALETTE}
                  selectedHex={draft.hairHex}
                  onSelect={(hex) => updateField('hairHex', hex)}
                />

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-zinc-200">Style</p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {HAIR_STYLES.map((style) => {
                      const selected = draft.hairStyle === style.id
                      const previewApp = { ...draft, hairStyle: style.id, hat: 'none' }
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => updateField('hairStyle', style.id)}
                          title={style.label}
                          className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center overflow-hidden transition-all cursor-pointer ${
                            selected
                              ? 'bg-white/12 ring-1.5 ring-white'
                              : 'bg-[#1c1d22] hover:bg-[#24262e] border border-white/[0.05]'
                          }`}
                        >
                          <PixelCharacterCanvas
                            appearance={previewApp}
                            scale={3}
                            cropHead
                            className="w-[48px] h-[48px]"
                          />
                          {style.id === 'none' && (
                            <span className="absolute bottom-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-semibold text-zinc-200">
                              None
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'outfit' && (
              <div className="space-y-5">
                <ColorSwatchRow
                  label="Colour"
                  palette={OUTFIT_PALETTE}
                  selectedHex={draft.outfitHex}
                  onSelect={(hex) => updateField('outfitHex', hex)}
                />

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-zinc-200">Style</p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {OUTFIT_STYLES.map((style) => {
                      const selected = draft.outfitStyle === style.id
                      const previewApp = { ...draft, outfitStyle: style.id }
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => updateField('outfitStyle', style.id)}
                          title={style.label}
                          className="group flex flex-col items-center gap-1 cursor-pointer"
                        >
                          <div
                            className={`w-full aspect-[4/5] rounded-2xl flex items-center justify-center transition-all ${
                              selected
                                ? 'bg-white/12 ring-1.5 ring-white'
                                : 'bg-[#1c1d22] group-hover:bg-[#24262e] border border-white/[0.05]'
                            }`}
                          >
                            <PixelCharacterCanvas
                              appearance={previewApp}
                              scale={3}
                              className="w-[48px] h-[72px]"
                            />
                          </div>
                          <span
                            className={`text-[10px] font-medium truncate max-w-full ${
                              selected ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'
                            }`}
                          >
                            {style.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'extras' && (
              <div className="space-y-4">
                {/* Sub-category Pills (Face | Glasses | Hat | Gloves | Bag) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {EXTRAS_SUBTABS.map((sub) => {
                    const isActive = extrasSubTab === sub.id
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setExtrasSubTab(sub.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-white text-zinc-950'
                            : 'bg-[#1c1d22] text-zinc-300 hover:bg-[#252730] hover:text-white'
                        }`}
                      >
                        {sub.label}
                      </button>
                    )
                  })}
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-zinc-200">Style</p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {activeExtrasGroup.options.map((opt) => {
                      const field = activeExtrasGroup.field
                      const selected = draft[field] === opt.id
                      const previewApp = { ...draft, [field]: opt.id }
                      const showFull = field === 'gloves' || field === 'bag'
                      const previewDirection =
                        field === 'bag' && opt.id === 'backpack' ? 'up' : 'down'
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateField(field, opt.id)}
                          title={opt.label}
                          className="group flex flex-col items-center gap-1 cursor-pointer"
                        >
                          <div
                            className={`relative w-full aspect-square rounded-2xl flex items-center justify-center overflow-hidden transition-all ${
                              selected
                                ? 'bg-white/12 ring-1.5 ring-white'
                                : 'bg-[#1c1d22] group-hover:bg-[#24262e] border border-white/[0.05]'
                            }`}
                          >
                            <PixelCharacterCanvas
                              appearance={previewApp}
                              direction={previewDirection}
                              scale={showFull ? 2.5 : 3}
                              cropHead={!showFull}
                              className={showFull ? 'w-[40px] h-[60px]' : 'w-[48px] h-[48px]'}
                            />
                            {opt.id === 'none' && (
                              <span className="absolute bottom-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] font-semibold text-zinc-200">
                                None
                              </span>
                            )}
                          </div>
                          {opt.id !== 'none' && (
                            <span
                              className={`text-[10px] font-medium truncate max-w-full ${
                                selected ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'
                              }`}
                            >
                              {opt.label}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Footer Bar (Undo · Randomize | Save) */}
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/8 bg-[#141519] shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Randomize</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2 rounded-full bg-white hover:bg-zinc-200 active:scale-96 text-zinc-950 text-xs font-semibold shadow-md transition-all cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
