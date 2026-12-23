import React from 'react'
import { motion } from 'framer-motion'
import {
  Hammer,
  MousePointer2,
  PlusSquare,
  BrickWall,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Check,
  Minus,
  Plus,
  Layers,
} from 'lucide-react'
import {
  EDITABLE_ORNAMENT_CATALOG,
  WALL_PRESETS,
  PATIO_MODES,
  FLOOR_STYLE_OPTIONS,
  CARPET_COLOR_PRESETS,
  FURNITURE_LABELS,
} from './officeLayoutStore'
import { OFFICE_ZONES } from './officeMapConfig'

export default function LayoutEditorToolbar({
  tool = 'select',
  placePresetId = 'plant',
  wallPresetId = 'wall_v',
  patioPresetId = 'patio_paint',
  selectedTarget = null,
  onChangeTool,
  onSelectPlacePreset,
  onSelectWallPreset,
  onSelectPatioPreset,
  onChangeZoneFloor,
  onChangeRugColor,
  onNudge,
  onResizeWall,
  onToggleWallExterior,
  onDeleteSelected,
  onResetDefault,
  onExitEditMode,
}) {
  const isWallSelected = selectedTarget?.kind === 'wall'
  const isPatioSelected = selectedTarget?.kind === 'patio'
  const isZoneSelected = selectedTarget?.kind === 'zone'
  const selItem = selectedTarget?.item || null
  const isRugSelected = selectedTarget?.kind === 'furniture' && selItem?.type === 'rug'
  const selLabel = isZoneSelected
    ? `Lantai: ${selItem?.name || ''}`
    : isPatioSelected
      ? 'Lantai Garden Patio'
      : isWallSelected
        ? selItem?.exterior
          ? 'Tembok Bata (Exterior)'
          : 'Tembok Putih (Interior)'
        : FURNITURE_LABELS[selItem?.type] || selItem?.type || ''
  const indoorZones = OFFICE_ZONES.filter((z) => !z.isOutdoorFallback)

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.16 }}
      className="pointer-events-auto absolute top-4 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,760px)] rounded-2xl bg-[#14161c]/95 backdrop-blur-xl border border-amber-400/30 shadow-2xl p-3 space-y-2.5 text-zinc-100"
    >
      {/* Top Row: Mode Switcher + Reset + Done */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
            <Hammer className="w-3.5 h-3.5" />
            Mode Edit Layout
          </span>

          <div className="inline-flex items-center p-0.5 rounded-xl bg-white/[0.06] border border-white/[0.08]">
            {[
              { id: 'select', label: 'Pindah / Edit', icon: MousePointer2 },
              { id: 'place', label: 'Ornamen', icon: PlusSquare },
              { id: 'wall', label: 'Tembok', icon: BrickWall },
              { id: 'floor', label: 'Lantai & Karpet', icon: Layers },
            ].map((tab) => {
              const Icon = tab.icon
              const active = tool === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTool?.(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'text-zinc-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onExitEditMode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Selesai</span>
          </button>
        </div>
      </div>

      {/* Ornament Picker Palette (when tool === 'place') */}
      {tool === 'place' && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/[0.08]">
          <span className="text-[11px] text-zinc-400 mr-1">Klik peta untuk taruh:</span>
          {EDITABLE_ORNAMENT_CATALOG.map((orn) => {
            const active = placePresetId === orn.id
            return (
              <button
                key={orn.id}
                type="button"
                onClick={() => onSelectPlacePreset?.(orn.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/[0.09]'
                }`}
              >
                <span>{orn.emoji}</span>
                <span>{orn.label}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Wall Picker Palette (when tool === 'wall') */}
      {tool === 'wall' && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/[0.08]">
          <span className="text-[11px] text-zinc-400 mr-1">Klik tembok utk edit, atau klik ruang kosong utk tambah:</span>
          {WALL_PRESETS.map((wp) => {
            const active = wallPresetId === wp.id
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => onSelectWallPreset?.(wp.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                    : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/[0.09]'
                }`}
              >
                <span>{wp.label}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Floor & Carpet Quick Picker (when tool === 'floor') */}
      {tool === 'floor' && (
        <div className="space-y-2 pt-1 border-t border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zinc-400 mr-1">Pilih Ruangan (atau klik ruangan/karpet di peta):</span>
            {indoorZones.map((z) => {
              const active = isZoneSelected && selItem?.id === z.id
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onChangeZoneFloor?.(z.id, null)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/[0.09]'
                  }`}
                >
                  {z.name}
                </button>
              )
            })}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zinc-400 mr-1">Garden Patio (klik langsung per 1 kotak di area taman):</span>
            {PATIO_MODES.map((pm) => {
              const active = patioPresetId === pm.id
              const isErase = pm.id === 'patio_erase'
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => onSelectPatioPreset?.(pm.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? isErase
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                        : 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                      : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/[0.09]'
                  }`}
                >
                  {pm.label}
                </button>
              )
            })}
          </div>
          {isZoneSelected && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-zinc-400 mr-1">Tekstur Lantai:</span>
              {FLOOR_STYLE_OPTIONS.map((fs) => {
                const active = selItem?.floorStyle === fs.id
                return (
                  <button
                    key={fs.id}
                    type="button"
                    onClick={() => onChangeZoneFloor?.(selItem.id, fs.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                        : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/[0.1]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-sm border border-white/25"
                      style={{ backgroundColor: fs.swatch }}
                    />
                    <span>{fs.label}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Selected Item Controls (Nudge / Resize / Color / Delete) */}
      {selItem && !isZoneSelected ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 font-semibold">
              {selLabel}
            </span>
            <span className="text-zinc-400 font-mono text-[11px]">
              x:{selItem.x} y:{selItem.y} ({selItem.w}×{selItem.h})
            </span>
            <span className="text-[11px] text-zinc-400 hidden sm:inline">
              · Klik tile kosong untuk pindah cepat
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Nudge 1 Tile Controls */}
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-white/[0.06] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => onNudge?.(-1, 0)}
                className="p-1.5 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
                title="Geser Kiri 1 kotak"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNudge?.(0, -1)}
                className="p-1.5 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
                title="Geser Atas 1 kotak"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNudge?.(0, 1)}
                className="p-1.5 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
                title="Geser Bawah 1 kotak"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNudge?.(1, 0)}
                className="p-1.5 rounded hover:bg-white/15 text-zinc-200 cursor-pointer"
                title="Geser Kanan 1 kotak"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Wall, Patio, or Carpet Resize Controls */}
            {(isWallSelected || isPatioSelected || isRugSelected) && (
              <>
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-[11px]">
                  <span className="text-zinc-400">W</span>
                  <button
                    type="button"
                    onClick={() => onResizeWall?.(-1, 0)}
                    className="p-1 rounded hover:bg-white/15 cursor-pointer"
                    title="Kurangi Lebar"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onResizeWall?.(1, 0)}
                    className="p-1 rounded hover:bg-white/15 cursor-pointer"
                    title="Tambah Lebar"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-[11px]">
                  <span className="text-zinc-400">H</span>
                  <button
                    type="button"
                    onClick={() => onResizeWall?.(0, -1)}
                    className="p-1 rounded hover:bg-white/15 cursor-pointer"
                    title="Kurangi Tinggi"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onResizeWall?.(0, 1)}
                    className="p-1 rounded hover:bg-white/15 cursor-pointer"
                    title="Tambah Tinggi"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                {isWallSelected && (
                  <button
                    type="button"
                    onClick={onToggleWallExterior}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/15 text-xs font-medium text-zinc-200 cursor-pointer"
                  >
                    {selItem.exterior ? 'Ubah ke Putih' : 'Ubah ke Bata'}
                  </button>
                )}
              </>
            )}

            {/* Carpet Color Swatches */}
            {isRugSelected && (
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.06] border border-white/[0.08]">
                {CARPET_COLOR_PRESETS.map((c) => {
                  const active = Number(selItem.color) === c.hex
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onChangeRugColor?.(c.hex)}
                      className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                        active ? 'scale-125 border-white ring-2 ring-amber-400' : 'border-white/30 hover:scale-110'
                      }`}
                      style={{ backgroundColor: c.css }}
                      title={c.label}
                    />
                  )
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onDeleteSelected}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 text-rose-200 text-xs font-medium cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="text-[11px] text-zinc-400 pt-1 border-t border-white/[0.08]">
          {tool === 'select'
            ? 'Klik ornamen (pot bunga, lampu, lukisan, karpet, dll.) atau tembok di peta untuk menggeser, mengubah ukuran, atau menghapus. Drag peta untuk menggeser kamera.'
            : tool === 'place'
              ? 'Pilih jenis ornamen di atas lalu klik langsung pada kotak (tile) tujuan di peta.'
              : 'Klik tembok yang sudah ada untuk menggeser/mengubah ukurannya, atau klik area kosong untuk menambahkan tembok baru.'}
        </div>
      )}
    </motion.div>
  )
}
