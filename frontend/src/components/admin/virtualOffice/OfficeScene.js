import Phaser from 'phaser'
import {
  TILE_SIZE,
  MAP_COLS,
  MAP_ROWS,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  GARDEN_PAD_X,
  GARDEN_PAD_Y,
  TOTAL_WORLD_WIDTH,
  TOTAL_WORLD_HEIGHT,
  OFFICE_ZONES,
  OFFICE_FURNITURE,
  ROLE_HEX_COLORS,
  buildCollisionGrid,
  getZoneAtPixel,
} from './officeMapConfig'
import {
  ensurePixelArtAtlas,
  getOrCreateCharacterFrame,
} from './pixelArtAtlas'
import { normalizeAppearance } from './characterSpriteEngine'
import { renderOfficeEnvironment } from './officeEnvironmentRenderer'
import {
  EDITABLE_ORNAMENT_CATALOG,
  WALL_PRESETS,
  loadSavedLayout,
  saveCustomLayout,
  clearSavedLayout,
  getDefaultLayout,
  buildCollisionGridFrom,
} from './officeLayoutStore'

const PLAYER_SPEED = 220
const MOVE_EMIT_INTERVAL_MS = 65
const PROXIMITY_RADIUS_PX = 140
const DEFAULT_ZOOM = 1.08
const MIN_ZOOM = 0.52
const MAX_ZOOM = 1.85

function hashString(str = '') {
  let hash = 0
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

/**
 * 4-way BFS pathfinder over the 64x38 collision grid so click-to-move
 * routes cleanly around cubicles and through room doorways.
 */
function findTilePath(grid, startCol, startRow, goalCol, goalRow) {
  const inBounds = (c, r) => c >= 0 && c < MAP_COLS && r >= 0 && r < MAP_ROWS
  if (!inBounds(startCol, startRow) || !inBounds(goalCol, goalRow)) return []
  if (grid[goalRow][goalCol]) return []
  if (startCol === goalCol && startRow === goalRow) return []

  const key = (c, r) => r * MAP_COLS + c
  const visited = new Uint8Array(MAP_COLS * MAP_ROWS)
  const parent = new Int32Array(MAP_COLS * MAP_ROWS).fill(-1)
  const queue = [key(startCol, startRow)]
  visited[queue[0]] = 1

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]

  const goalKey = key(goalCol, goalRow)
  let found = false

  for (let head = 0; head < queue.length; head += 1) {
    const curr = queue[head]
    if (curr === goalKey) {
      found = true
      break
    }
    const c = curr % MAP_COLS
    const r = Math.floor(curr / MAP_COLS)

    for (const [dc, dr] of dirs) {
      const nc = c + dc
      const nr = r + dr
      if (!inBounds(nc, nr) || grid[nr][nc]) continue
      const nk = key(nc, nr)
      if (visited[nk]) continue
      visited[nk] = 1
      parent[nk] = curr
      queue.push(nk)
    }
  }

  if (!found) return []

  const path = []
  let trace = goalKey
  const startKey = key(startCol, startRow)
  while (trace !== startKey && trace !== -1) {
    const tc = trace % MAP_COLS
    const tr = Math.floor(trace / MAP_COLS)
    path.push({
      x: tc * TILE_SIZE + TILE_SIZE / 2,
      y: tr * TILE_SIZE + TILE_SIZE / 2,
    })
    trace = parent[trace]
  }
  path.reverse()
  return path
}

const OFFICE_PNG_ASSET_KEYS = [
  'vo_grass_day',
  'vo_grass_night',
  'vo_patio_day',
  'vo_patio_night',
  'vo_stone_day',
  'vo_stone_night',
  'vo_cream_day',
  'vo_cream_night',
  'vo_terracotta_day',
  'vo_terracotta_night',
  'vo_slate_day',
  'vo_slate_night',
  'vo_wood_day',
  'vo_wood_night',
  'vo_carpet_day',
  'vo_carpet_night',
  'vo_tree',
  'vo_bush',
  'vo_flower',
  'vo_cubicle_blue',
  'vo_cubicle_green',
  'vo_cubicle_white',
  'vo_cubicle_code',
  'vo_cubicle_cool_blue',
  'vo_cubicle_cool_green',
  'vo_cubicle_cool_white',
  'vo_cubicle_cool_code',
  'vo_swivel_chair',
  'vo_orange_chair',
  'vo_bench',
  'vo_plant',
  'vo_lamp_red',
  'vo_lamp_blue',
  'vo_vending',
  'vo_bookshelf',
  'vo_coffee_bar',
  'vo_watercooler',
  'vo_wall_chart',
  'vo_wall_art',
  'vo_wall_clock',
  'vo_notice_board',
  'vo_prop_mug',
  'vo_prop_cactus',
  'vo_prop_notebooks',
  'vo_desk_laptop',
  'vo_prop_dual_monitor',
  'vo_prop_emerald_monitor',
]

export default class OfficeScene extends Phaser.Scene {
  constructor(bridge = {}) {
    super({ key: 'OfficeScene' })
    this.bridge = bridge
    this.isDark = Boolean(bridge.isDark)
    const initialLayout = loadSavedLayout()
    this.activeWalls = initialLayout.walls
    this.activeFurniture = initialLayout.furniture
    this.activeZoneFloors = initialLayout.zoneFloors || {}
    this.activePatios = initialLayout.patios || []
    this.collisionGrid = buildCollisionGridFrom(this.activeWalls, this.activeFurniture)
    this.layoutEditMode = false
    this.layoutEditTool = 'select'
    this.layoutPlacePresetId = 'plant'
    this.layoutWallPresetId = 'wall_v'
    this.layoutPatioPresetId = 'patio_paint'
    this.selectedLayoutTarget = null
    this.editOverlayGfx = null
    this.avatars = new Map()
    this.selfId = null
    this.pendingState = null
    this.movePath = []
    this.lastMoveEmitAt = 0
    this.lastSentState = null
    this.currentZoneName = 'Main Hall'
    this.lastProximityIdsKey = ''
    this.inputFocused = false
    this.mapLayer = null
    this.furnitureLayer = null
    this.deskBadgeLayer = null
    this.decorOverlayLayer = null
    this.targetMarker = null
    this.pendingSeat = null
    this.deskClaims = {}
    this.cameraFollowing = true
    this.dragState = null
    this.flingVelocity = null
    this.suppressNextFloorClick = false
    this.chairs = OFFICE_FURNITURE.flatMap((item) => {
      if (
        item.type === 'swivelChair' ||
        item.type === 'orangeChair' ||
        item.type === 'devChair' ||
        item.type === 'armchair'
      ) {
        return [{ ...item, faceDir: item.faceDir || 'down' }]
      }
      if (item.type === 'bench') {
        return [
          { ...item, x: item.x, faceDir: item.faceDir || 'down' },
          { ...item, x: item.x + 1, faceDir: item.faceDir || 'down' },
        ]
      }
      if (item.type === 'sofa') {
        const seatRow = item.h >= 2 ? item.y + 1 : item.y
        const seats = []
        for (let c = 0; c < item.w; c += 1) {
          seats.push({
            ...item,
            x: item.x + c,
            y: seatRow,
            faceDir: item.faceDir || 'down',
          })
        }
        return seats
      }
      return []
    })
    this.nearbyChair = null
    this.seatPromptState = { visible: false, mode: 'sit', x: 0, y: 0 }
    this.lastSeatPromptMode = null
    this.meetingBadgePos = null
    this.interactKey = null
    this.tileHoverMarker = null
    this.lastHoverTileKey = ''
    this.hoverPointerPos = null
    this.isReady = false
  }

  preload() {
    OFFICE_PNG_ASSET_KEYS.forEach((key) => {
      this.load.image(key, `/assets/office/${key}.png`)
    })
  }

  getMinZoom() {
    const cam = this.cameras?.main
    if (!cam || !cam.width || !cam.height) return MIN_ZOOM
    const coverZoom = Math.max(cam.width / TOTAL_WORLD_WIDTH, cam.height / TOTAL_WORLD_HEIGHT)
    return Math.max(MIN_ZOOM, coverZoom)
  }

  create() {
    ensurePixelArtAtlas(this)

    this.cameras.main.setBounds(
      -GARDEN_PAD_X * TILE_SIZE,
      -GARDEN_PAD_Y * TILE_SIZE,
      TOTAL_WORLD_WIDTH,
      TOTAL_WORLD_HEIGHT
    )
    const startZoom = Phaser.Math.Clamp(DEFAULT_ZOOM, this.getMinZoom(), MAX_ZOOM)
    this.cameras.main.setZoom(startZoom)
    this.cameras.main.centerOn(33 * TILE_SIZE, 17 * TILE_SIZE)
    this.bridge.onZoomChange?.(startZoom)

    this.mapLayer = this.add.container(0, 0).setDepth(0)
    this.furnitureLayer = this.add.container(0, 0).setDepth(2)
    this.deskBadgeLayer = this.add.container(0, 0).setDepth(4)
    this.decorOverlayLayer = this.add.container(0, 0).setDepth(25)
    this.editOverlayGfx = this.add.graphics().setDepth(30)

    this.renderEnvironment()

    this.targetMarker = this.add
      .circle(0, 0, 10, 0x22c55e, 0.28)
      .setDepth(3)
      .setVisible(false)
    this.targetMarker.setStrokeStyle(2, 0x22c55e, 0.9)

    this.tileHoverMarker = this.createTileHoverMarker()

    const canvasEl = this.game.canvas
    const handleCanvasPointerMove = (ev) => {
      if (ev.target !== canvasEl) {
        this.hoverPointerPos = null
        this.hideTileHover()
        return
      }
      const rect = canvasEl.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const scaleX = this.scale.width / rect.width
      const scaleY = this.scale.height / rect.height
      this.hoverPointerPos = {
        x: (ev.clientX - rect.left) * scaleX,
        y: (ev.clientY - rect.top) * scaleY,
      }
      this.updateTileHover()
    }
    const handleCanvasPointerLeave = () => {
      this.hoverPointerPos = null
      this.hideTileHover()
    }
    window.addEventListener('pointermove', handleCanvasPointerMove, { passive: true })
    canvasEl.addEventListener('pointerleave', handleCanvasPointerLeave)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('pointermove', handleCanvasPointerMove)
      canvasEl.removeEventListener('pointerleave', handleCanvasPointerLeave)
    })

    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys(
      {
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
      },
      false
    )
    this.interactKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.E,
      false
    )
    // Never call preventDefault() globally so typing W/A/S/D/E/Space/Arrows in chat & forms is never swallowed
    this.input.keyboard.clearCaptures()

    // Drag-to-pan + inertia fling + click-to-move on pointerup (TinyFloor CameraRig pattern)
    this.input.on('pointerdown', (pointer, currentlyOver) => {
      this.flingVelocity = null
      if (!this.layoutEditMode && currentlyOver && currentlyOver.length > 0) return

      this.dragState = {
        startX: pointer.x,
        startY: pointer.y,
        scrollX: this.cameras.main.scrollX,
        scrollY: this.cameras.main.scrollY,
        isDragging: pointer.rightButtonDown() || pointer.middleButtonDown(),
        moves: [],
      }

      if (this.dragState.isDragging) {
        this.cameras.main.stopFollow()
        this.cameraFollowing = false
      }
    })

    this.input.on('pointermove', (pointer) => {
      if (!this.dragState || !pointer.isDown) return
      const dx = pointer.x - this.dragState.startX
      const dy = pointer.y - this.dragState.startY

      if (!this.dragState.isDragging && Math.hypot(dx, dy) > 6) {
        this.dragState.isDragging = true
        this.suppressNextFloorClick = true
        this.cameras.main.stopFollow()
        this.cameraFollowing = false
        this.input.setDefaultCursor('grabbing')
      }

      if (this.dragState.isDragging) {
        const cam = this.cameras.main
        cam.scrollX = cam.clampX(this.dragState.scrollX - dx / cam.zoom)
        cam.scrollY = cam.clampY(this.dragState.scrollY - dy / cam.zoom)

        const now = performance.now()
        this.dragState.moves.push({ t: now, x: cam.scrollX, y: cam.scrollY })
        while (this.dragState.moves.length > 2 && now - this.dragState.moves[0].t > 90) {
          this.dragState.moves.shift()
        }
      }
    })

    const handlePointerUp = (pointer, currentlyOver) => {
      this.input.setDefaultCursor('default')
      const drag = this.dragState
      this.dragState = null

      if (drag?.isDragging) {
        const now = performance.now()
        const recent = drag.moves.filter((m) => now - m.t <= 90)
        if (recent.length >= 2) {
          const first = recent[0]
          const last = recent[recent.length - 1]
          const elapsed = Math.max(16, last.t - first.t)
          const vx = (last.x - first.x) / elapsed
          const vy = (last.y - first.y) / elapsed
          if (Math.hypot(vx, vy) > 0.08) {
            this.flingVelocity = { vx: vx * 16, vy: vy * 16 }
          }
        }
        return
      }

      if (this.suppressNextFloorClick) {
        this.suppressNextFloorClick = false
        return
      }
      if (pointer.rightButtonDown() || pointer.middleButtonDown()) return

      if (this.layoutEditMode) {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
        const clickedCol = Math.floor(worldPt.x / TILE_SIZE)
        const clickedRow = Math.floor(worldPt.y / TILE_SIZE)
        this.handleLayoutEditorClick(clickedCol, clickedRow)
        return
      }

      if (currentlyOver && currentlyOver.length > 0) return

      this.bridge.onCanvasEmptyClick?.()
      this.pendingSeat = null
      this.recenterOnSelf()
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
      const clickedCol = Math.floor(worldPt.x / TILE_SIZE)
      const clickedRow = Math.floor(worldPt.y / TILE_SIZE)
      const chairAtTile = this.chairs.find(
        (c) => c.x === clickedCol && c.y === clickedRow
      )
      if (chairAtTile) {
        this.sitAtTile(chairAtTile.x, chairAtTile.y, chairAtTile.faceDir || 'down')
        return
      }
      this.navigateSelfToWorld(worldPt.x, worldPt.y)
    }

    this.input.on('pointerup', handlePointerUp)
    this.input.on('pointerupoutside', () => {
      this.input.setDefaultCursor('default')
      this.dragState = null
      this.hideTileHover()
    })
    this.input.on('gameout', () => {
      this.hideTileHover()
    })

    // Cursor-anchored smooth wheel zoom
    this.input.on('wheel', (pointer, _objs, _dx, deltaY) => {
      const cam = this.cameras.main
      const minZoom = this.getMinZoom()
      const nextZoom = Phaser.Math.Clamp(cam.zoom - deltaY * 0.001, minZoom, MAX_ZOOM)
      if (Math.abs(nextZoom - cam.zoom) < 0.001) return

      if (!this.cameraFollowing) {
        const before = cam.getWorldPoint(pointer.x, pointer.y)
        cam.setZoom(nextZoom)
        const after = cam.getWorldPoint(pointer.x, pointer.y)
        cam.scrollX = cam.clampX(cam.scrollX + (before.x - after.x))
        cam.scrollY = cam.clampY(cam.scrollY + (before.y - after.y))
      } else {
        cam.setZoom(nextZoom)
      }
      this.updateNameplateScales()
      this.bridge.onZoomChange?.(nextZoom)
    })

    this.isReady = true
    if (this.pendingState) {
      this.applyOfficeState(this.pendingState)
      this.pendingState = null
    }

    this.bridge.onSceneReady?.(this)
  }

  createTileHoverMarker() {
    const marker = this.add.graphics().setDepth(3).setVisible(false)
    const margin = 4
    const armLen = 7
    const thickness = 2
    const right = TILE_SIZE - margin
    const bottom = TILE_SIZE - margin

    marker.fillStyle(0x3f4752, 0.72)

    // Top-left bracket
    marker.fillRect(margin + 1, margin, armLen, thickness)
    marker.fillRect(margin, margin + 1, thickness, armLen)

    // Top-right bracket
    marker.fillRect(right - armLen - 1, margin, armLen, thickness)
    marker.fillRect(right - thickness, margin + 1, thickness, armLen)

    // Bottom-left bracket
    marker.fillRect(margin + 1, bottom - thickness, armLen, thickness)
    marker.fillRect(margin, bottom - armLen - 1, thickness, armLen)

    // Bottom-right bracket
    marker.fillRect(right - armLen - 1, bottom - thickness, armLen, thickness)
    marker.fillRect(right - thickness, bottom - armLen - 1, thickness, armLen)

    return marker
  }

  hideTileHover() {
    this.lastHoverTileKey = ''
    if (this.tileHoverMarker) {
      this.tileHoverMarker.setVisible(false)
    }
  }

  updateTileHover() {
    if (!this.tileHoverMarker || !this.collisionGrid) return
    if (!this.hoverPointerPos || this.dragState?.isDragging) {
      this.hideTileHover()
      return
    }

    const worldPt = this.cameras.main.getWorldPoint(
      this.hoverPointerPos.x,
      this.hoverPointerPos.y
    )
    const col = Math.floor(worldPt.x / TILE_SIZE)
    const row = Math.floor(worldPt.y / TILE_SIZE)

    if (
      col < 0 ||
      col >= MAP_COLS ||
      row < 0 ||
      row >= MAP_ROWS ||
      this.collisionGrid[row]?.[col]
    ) {
      this.hideTileHover()
      return
    }

    const key = `${col}:${row}`
    if (this.lastHoverTileKey !== key) {
      this.lastHoverTileKey = key
      this.tileHoverMarker.setPosition(col * TILE_SIZE, row * TILE_SIZE)
    }
    this.tileHoverMarker.setVisible(true)
  }

  setTheme(isDark) {
    if (this.isDark === Boolean(isDark)) return
    this.isDark = Boolean(isDark)
    if (this.mapLayer && this.furnitureLayer) {
      this.renderEnvironment()
    }
  }

  isDomTextInputFocused() {
    if (typeof document === 'undefined') return false
    const el = document.activeElement
    if (!el) return false
    const tag = el.tagName
    return (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      Boolean(el.isContentEditable)
    )
  }

  setInputFocused(focused) {
    this.inputFocused = Boolean(focused)
    if (this.input?.keyboard) {
      if (this.inputFocused) {
        this.input.keyboard.resetKeys()
      }
      this.input.keyboard.enabled = !this.inputFocused
    }
  }

  setZoomLevel(zoom) {
    const cam = this.cameras.main
    if (!cam) return
    const clamped = Phaser.Math.Clamp(zoom, this.getMinZoom(), MAX_ZOOM)
    cam.setZoom(clamped)
    this.updateNameplateScales()
    this.bridge.onZoomChange?.(clamped)
  }

  updateNameplateScales() {
    const zoom = this.cameras?.main?.zoom || 1
    const plateScale = Phaser.Math.Clamp(1 / zoom, 0.72, 1.35)
    for (const entry of this.avatars.values()) {
      entry.nameTagGroup?.setScale(plateScale)
    }
  }

  recenterOnSelf() {
    const selfAvatar = this.avatars.get(this.selfId)
    if (selfAvatar && this.cameras?.main) {
      this.flingVelocity = null
      this.cameraFollowing = true
      this.cameras.main.startFollow(selfAvatar.container, true, 0.14, 0.14)
    }
  }

  focusOnUser(userId) {
    const avatar = this.avatars.get(userId)
    if (!avatar || !this.cameras?.main) return
    this.flingVelocity = null
    this.cameraFollowing = false
    this.cameras.main.stopFollow()
    this.cameras.main.pan(avatar.container.x, avatar.container.y, 420, 'Sine.easeOut')
  }

  walkToDesk(deskId) {
    const desk = OFFICE_FURNITURE.find((f) => f.deskId === deskId)
    if (!desk?.seatTile) return
    this.recenterOnSelf()
    this.sitAtTile(desk.seatTile.x, desk.seatTile.y, desk.seatTile.faceDir || 'up')
  }

  teleportToZone(zoneId) {
    const zone = OFFICE_ZONES.find((z) => z.id === zoneId)
    const selfAvatar = this.avatars.get(this.selfId)
    if (!zone || !selfAvatar) return

    this.movePath = []
    this.pendingSeat = null
    selfAvatar.isSitting = false
    this.targetMarker?.setVisible(false)
    selfAvatar.container.setPosition(zone.spawn.x, zone.spawn.y)
    selfAvatar.targetX = zone.spawn.x
    selfAvatar.targetY = zone.spawn.y
    this.recenterOnSelf()
    this.checkZoneTransition(zone.spawn.x, zone.spawn.y)
    this.emitMoveNow(zone.spawn.x, zone.spawn.y, 'down', false, zone.name, false)
  }

  isSeatOccupiedByOther(tileX, tileY) {
    const cx = tileX * TILE_SIZE + TILE_SIZE / 2
    const cy = tileY * TILE_SIZE + TILE_SIZE / 2
    for (const [id, av] of this.avatars.entries()) {
      if (id === this.selfId || !av?.container) continue
      if (av.isSitting && Math.hypot(av.container.x - cx, av.container.y - cy) <= 20) {
        return true
      }
    }
    return false
  }

  sitAtTile(tileX, tileY, faceDir = 'up') {
    const selfAvatar = this.avatars.get(this.selfId)
    if (!selfAvatar) return
    if (this.isSeatOccupiedByOther(tileX, tileY)) {
      this.pendingSeat = null
      return
    }
    const destX = tileX * TILE_SIZE + TILE_SIZE / 2
    const destY = tileY * TILE_SIZE + TILE_SIZE / 2
    const dist = Math.hypot(destX - selfAvatar.container.x, destY - selfAvatar.container.y)

    if (dist <= 20) {
      this.movePath = []
      this.pendingSeat = null
      this.targetMarker?.setVisible(false)
      selfAvatar.container.setPosition(destX, destY)
      selfAvatar.direction = faceDir
      selfAvatar.isSitting = true
      selfAvatar.isMoving = false
      this.refreshAvatarSprite(selfAvatar, 0)
      this.emitMoveNow(destX, destY, faceDir, false, this.currentZoneName, true)
      return
    }

    this.pendingSeat = { x: destX, y: destY, faceDir }
    this.navigateSelfToWorld(destX, destY)
  }

  updateDeskClaims(desks = {}) {
    this.deskClaims = desks || {}
    if (this.deskBadgeLayer) {
      this.renderDeskBadges()
    }
  }

  renderDeskBadges() {
    this.deskBadgeLayer.removeAll(true)
    OFFICE_FURNITURE.forEach((item) => {
      if (item.type !== 'cubicle' || !item.deskId) return
      const claim = this.deskClaims[item.deskId]
      if (!claim) return

      const cx = (item.x + item.w / 2) * TILE_SIZE
      const decor = claim.decor || {}

      if (decor.monitor === 'dual') {
        this.deskBadgeLayer.add(
          this.add.image(cx, item.y * TILE_SIZE + 16, 'vo_prop_dual_monitor')
        )
      } else if (decor.monitor === 'emerald') {
        this.deskBadgeLayer.add(
          this.add.image(cx, item.y * TILE_SIZE + 16, 'vo_prop_emerald_monitor')
        )
      }

      if (decor.deskItem === 'mug') {
        this.deskBadgeLayer.add(
          this.add.image(item.x * TILE_SIZE + 26, item.y * TILE_SIZE + 36, 'vo_prop_mug')
        )
      } else if (decor.deskItem === 'cactus') {
        this.deskBadgeLayer.add(
          this.add.image(item.x * TILE_SIZE + 26, item.y * TILE_SIZE + 34, 'vo_prop_cactus')
        )
      } else if (decor.deskItem === 'notebooks') {
        this.deskBadgeLayer.add(
          this.add.image(item.x * TILE_SIZE + 26, item.y * TILE_SIZE + 36, 'vo_prop_notebooks')
        )
      }
    })
  }

  renderEnvironment() {
    renderOfficeEnvironment(this, hashString)
    this.renderLayoutEditOverlay()
  }

  rebuildChairsFromActiveFurniture() {
    this.chairs = (this.activeFurniture || OFFICE_FURNITURE).flatMap((item) => {
      if (
        item.type === 'swivelChair' ||
        item.type === 'orangeChair' ||
        item.type === 'devChair' ||
        item.type === 'armchair'
      ) {
        return [{ ...item, faceDir: item.faceDir || 'down' }]
      }
      if (item.type === 'bench') {
        return [
          { ...item, x: item.x, faceDir: item.faceDir || 'down' },
          { ...item, x: item.x + 1, faceDir: item.faceDir || 'down' },
        ]
      }
      if (item.type === 'sofa') {
        const seatRow = item.h >= 2 ? item.y + 1 : item.y
        const seats = []
        for (let c = 0; c < item.w; c += 1) {
          seats.push({
            ...item,
            x: item.x + c,
            y: seatRow,
            faceDir: item.faceDir || 'down',
          })
        }
        return seats
      }
      return []
    })
  }

  notifyLayoutSelection() {
    if (!this.selectedLayoutTarget) {
      this.bridge.onLayoutSelectionChange?.(null)
      return
    }
    const { kind, index, zoneId } = this.selectedLayoutTarget
    if (kind === 'zone') {
      const zone = OFFICE_ZONES.find((z) => z.id === zoneId)
      if (!zone) {
        this.selectedLayoutTarget = null
        this.bridge.onLayoutSelectionChange?.(null)
        return
      }
      this.bridge.onLayoutSelectionChange?.({
        kind: 'zone',
        zoneId: zone.id,
        item: {
          id: zone.id,
          name: zone.name,
          floorStyle: this.activeZoneFloors?.[zone.id] || zone.floorStyle,
          x: zone.bounds.x1,
          y: zone.bounds.y1,
          w: zone.bounds.x2 - zone.bounds.x1 + 1,
          h: zone.bounds.y2 - zone.bounds.y1 + 1,
        },
      })
      return
    }
    const list =
      kind === 'wall'
        ? this.activeWalls
        : kind === 'patio'
          ? this.activePatios
          : this.activeFurniture
    const item = list[index]
    if (!item) {
      this.selectedLayoutTarget = null
      this.bridge.onLayoutSelectionChange?.(null)
      return
    }
    this.bridge.onLayoutSelectionChange?.({ kind, index, item: { ...item } })
  }

  commitLayoutChange() {
    this.collisionGrid = buildCollisionGridFrom(this.activeWalls, this.activeFurniture)
    this.rebuildChairsFromActiveFurniture()
    saveCustomLayout({
      walls: this.activeWalls,
      furniture: this.activeFurniture,
      zoneFloors: this.activeZoneFloors,
      patios: this.activePatios,
    })
    this.renderEnvironment()
    this.notifyLayoutSelection()
  }

  setLayoutEditMode(enabled) {
    this.layoutEditMode = Boolean(enabled)
    if (!this.layoutEditMode) {
      this.selectedLayoutTarget = null
      this.notifyLayoutSelection()
    } else {
      this.cameras?.main?.stopFollow()
      this.cameraFollowing = false
    }
    this.renderLayoutEditOverlay()
  }

  setLayoutEditTool(tool, presetId) {
    if (tool) this.layoutEditTool = tool
    if (tool === 'place' && presetId) this.layoutPlacePresetId = presetId
    if (tool === 'wall' && presetId) this.layoutWallPresetId = presetId
    if (tool === 'floor' && presetId) this.layoutPatioPresetId = presetId
    this.renderLayoutEditOverlay()
  }

  findFurnitureAtTile(col, row) {
    // Search top-most first (reverse order), prefer non-rug ornaments over rugs
    let rugMatch = -1
    for (let i = this.activeFurniture.length - 1; i >= 0; i -= 1) {
      const f = this.activeFurniture[i]
      if (col >= f.x && col < f.x + f.w && row >= f.y && row < f.y + f.h) {
        if (f.type === 'rug') {
          if (rugMatch === -1) rugMatch = i
        } else {
          return i
        }
      }
    }
    return rugMatch
  }

  findWallAtTile(col, row) {
    for (let i = this.activeWalls.length - 1; i >= 0; i -= 1) {
      const w = this.activeWalls[i]
      if (col >= w.x && col < w.x + w.w && row >= w.y && row < w.y + w.h) {
        return i
      }
    }
    return -1
  }

  findPatioAtTile(col, row) {
    for (let i = this.activePatios.length - 1; i >= 0; i -= 1) {
      const p = this.activePatios[i]
      if (col >= p.x && col < p.x + p.w && row >= p.y && row < p.y + p.h) {
        return i
      }
    }
    return -1
  }

  paintPatioTile(col, row) {
    if (this.findPatioAtTile(col, row) !== -1) return
    this.activePatios.push({ x: col, y: row, w: 1, h: 1 })
    this.selectedLayoutTarget = null
    this.commitLayoutChange()
  }

  erasePatioTile(col, row) {
    let changed = false
    const nextPatios = []
    for (const p of this.activePatios) {
      const pw = Math.max(1, p.w || 1)
      const ph = Math.max(1, p.h || 1)
      if (col >= p.x && col < p.x + pw && row >= p.y && row < p.y + ph) {
        changed = true
        // Expand only the affected patio rect into 1x1 tiles, omitting (col, row)
        for (let r = p.y; r < p.y + ph; r += 1) {
          for (let c = p.x; c < p.x + pw; c += 1) {
            if (c === col && r === row) continue
            nextPatios.push({ x: c, y: r, w: 1, h: 1 })
          }
        }
      } else {
        nextPatios.push(p)
      }
    }
    if (changed) {
      this.activePatios = nextPatios
      this.selectedLayoutTarget = null
      this.commitLayoutChange()
    }
  }

  handleLayoutEditorClick(col, row) {
    const minCol = -GARDEN_PAD_X
    const maxCol = MAP_COLS + GARDEN_PAD_X - 1
    const minRow = -GARDEN_PAD_Y
    const maxRow = MAP_ROWS + GARDEN_PAD_Y - 1
    if (col < minCol || col > maxCol || row < minRow || row > maxRow) return

    if (this.layoutEditTool === 'floor') {
      // 1. Check if user clicked on a carpet (rug)
      for (let i = this.activeFurniture.length - 1; i >= 0; i -= 1) {
        const f = this.activeFurniture[i]
        if (f.type === 'rug' && col >= f.x && col < f.x + f.w && row >= f.y && row < f.y + f.h) {
          this.selectedLayoutTarget = { kind: 'furniture', index: i }
          this.renderLayoutEditOverlay()
          this.notifyLayoutSelection()
          return
        }
      }
      // 2. Check if user clicked inside an indoor room zone (not Garden Patio)
      const zone = getZoneAtPixel(col * TILE_SIZE + 16, row * TILE_SIZE + 16)
      if (zone && !zone.isOutdoorFallback) {
        this.selectedLayoutTarget = { kind: 'zone', zoneId: zone.id }
        this.renderLayoutEditOverlay()
        this.notifyLayoutSelection()
        return
      }
      // 3. Outdoor Garden area: 1x1 per-tile Patio Paint or Erase
      if (this.layoutPatioPresetId === 'patio_erase') {
        this.erasePatioTile(col, row)
      } else {
        this.paintPatioTile(col, row)
      }
      return
    }

    if (this.layoutEditTool === 'place') {
      const preset =
        EDITABLE_ORNAMENT_CATALOG.find((p) => p.id === this.layoutPlacePresetId) ||
        EDITABLE_ORNAMENT_CATALOG[0]
      const newItem = {
        type: preset.type,
        x: Math.min(maxCol - preset.w + 1, Math.max(minCol, col)),
        y: Math.min(maxRow - preset.h + 1, Math.max(minRow, row)),
        w: preset.w,
        h: preset.h,
        solid: Boolean(preset.solid),
        ...(preset.faceDir ? { faceDir: preset.faceDir } : {}),
        ...(preset.variant ? { variant: preset.variant } : {}),
        ...(preset.color ? { color: preset.color } : {}),
      }
      this.activeFurniture.push(newItem)
      this.selectedLayoutTarget = {
        kind: 'furniture',
        index: this.activeFurniture.length - 1,
      }
      this.commitLayoutChange()
      return
    }

    if (this.layoutEditTool === 'wall') {
      const wallIdx = this.findWallAtTile(col, row)
      if (wallIdx !== -1) {
        this.selectedLayoutTarget = { kind: 'wall', index: wallIdx }
        this.renderLayoutEditOverlay()
        this.notifyLayoutSelection()
        return
      }
      const preset =
        WALL_PRESETS.find((p) => p.id === this.layoutWallPresetId) || WALL_PRESETS[0]
      const newWall = {
        x: Math.min(MAP_COLS - preset.w, Math.max(0, col)),
        y: Math.min(MAP_ROWS - preset.h, Math.max(0, row)),
        w: preset.w,
        h: preset.h,
        ...(preset.exterior ? { exterior: true } : {}),
      }
      this.activeWalls.push(newWall)
      this.selectedLayoutTarget = {
        kind: 'wall',
        index: this.activeWalls.length - 1,
      }
      this.commitLayoutChange()
      return
    }

    // Default tool: 'select' (pick ornament/wall, or click empty tile to move selected item)
    const furnIdx = this.findFurnitureAtTile(col, row)
    if (furnIdx !== -1) {
      this.selectedLayoutTarget = { kind: 'furniture', index: furnIdx }
      this.renderLayoutEditOverlay()
      this.notifyLayoutSelection()
      return
    }

    const wallIdx = this.findWallAtTile(col, row)
    if (wallIdx !== -1) {
      this.selectedLayoutTarget = { kind: 'wall', index: wallIdx }
      this.renderLayoutEditOverlay()
      this.notifyLayoutSelection()
      return
    }

    const patioIdx = this.findPatioAtTile(col, row)
    if (patioIdx !== -1) {
      this.selectedLayoutTarget = { kind: 'patio', index: patioIdx }
      this.renderLayoutEditOverlay()
      this.notifyLayoutSelection()
      return
    }

    // Clicking an empty tile while an item is selected moves it directly to that tile
    if (this.selectedLayoutTarget) {
      const { kind, index } = this.selectedLayoutTarget
      const list =
        kind === 'wall'
          ? this.activeWalls
          : kind === 'patio'
            ? this.activePatios
            : this.activeFurniture
      const item = list[index]
      if (item) {
        item.x = Math.min(maxCol - item.w + 1, Math.max(minCol, col))
        item.y = Math.min(maxRow - item.h + 1, Math.max(minRow, row))
        this.commitLayoutChange()
      }
    }
  }

  nudgeSelectedLayoutItem(dx, dy) {
    if (!this.selectedLayoutTarget) return
    const { kind, index } = this.selectedLayoutTarget
    const list =
      kind === 'wall'
        ? this.activeWalls
        : kind === 'patio'
          ? this.activePatios
          : this.activeFurniture
    const item = list[index]
    if (!item) return
    const minCol = kind === 'patio' || kind === 'furniture' ? -GARDEN_PAD_X : 0
    const maxCol = kind === 'patio' || kind === 'furniture' ? MAP_COLS + GARDEN_PAD_X : MAP_COLS
    const minRow = kind === 'patio' || kind === 'furniture' ? -GARDEN_PAD_Y : 0
    const maxRow = kind === 'patio' || kind === 'furniture' ? MAP_ROWS + GARDEN_PAD_Y : MAP_ROWS
    item.x = Math.min(maxCol - item.w, Math.max(minCol, item.x + dx))
    item.y = Math.min(maxRow - item.h, Math.max(minRow, item.y + dy))
    if (item.seatTile) {
      item.seatTile = {
        ...item.seatTile,
        x: Math.min(MAP_COLS - 1, Math.max(0, item.seatTile.x + dx)),
        y: Math.min(MAP_ROWS - 1, Math.max(0, item.seatTile.y + dy)),
      }
    }
    this.commitLayoutChange()
  }

  resizeSelectedWall(dw, dh) {
    if (this.selectedLayoutTarget?.kind === 'wall') {
      const wall = this.activeWalls[this.selectedLayoutTarget.index]
      if (!wall) return
      wall.w = Math.min(MAP_COLS - wall.x, Math.max(1, wall.w + dw))
      wall.h = Math.min(MAP_ROWS - wall.y, Math.max(1, wall.h + dh))
      this.commitLayoutChange()
      return
    }
    if (this.selectedLayoutTarget?.kind === 'patio') {
      const patio = this.activePatios[this.selectedLayoutTarget.index]
      if (!patio) return
      patio.w = Math.min(MAP_COLS + GARDEN_PAD_X - patio.x, Math.max(2, patio.w + dw))
      patio.h = Math.min(MAP_ROWS + GARDEN_PAD_Y - patio.y, Math.max(2, patio.h + dh))
      this.commitLayoutChange()
      return
    }
    if (this.selectedLayoutTarget?.kind === 'furniture') {
      const item = this.activeFurniture[this.selectedLayoutTarget.index]
      if (!item || item.type !== 'rug') return
      item.w = Math.min(MAP_COLS - item.x, Math.max(1, item.w + dw))
      item.h = Math.min(MAP_ROWS - item.y, Math.max(1, item.h + dh))
      this.commitLayoutChange()
    }
  }

  setSelectedRugColor(colorHex) {
    if (this.selectedLayoutTarget?.kind !== 'furniture') return
    const item = this.activeFurniture[this.selectedLayoutTarget.index]
    if (!item || item.type !== 'rug') return
    item.color = Number(colorHex)
    this.commitLayoutChange()
  }

  setZoneFloorStyle(zoneId, floorStyle) {
    if (!zoneId || !floorStyle) return
    this.activeZoneFloors = {
      ...(this.activeZoneFloors || {}),
      [zoneId]: floorStyle,
    }
    this.selectedLayoutTarget = { kind: 'zone', zoneId }
    this.commitLayoutChange()
  }

  toggleSelectedWallExterior() {
    if (this.selectedLayoutTarget?.kind !== 'wall') return
    const wall = this.activeWalls[this.selectedLayoutTarget.index]
    if (!wall) return
    wall.exterior = !wall.exterior
    this.commitLayoutChange()
  }

  deleteSelectedLayoutItem() {
    if (!this.selectedLayoutTarget) return
    const { kind, index } = this.selectedLayoutTarget
    if (kind === 'wall') {
      this.activeWalls.splice(index, 1)
    } else if (kind === 'patio') {
      this.activePatios.splice(index, 1)
    } else if (kind === 'furniture') {
      this.activeFurniture.splice(index, 1)
    }
    this.selectedLayoutTarget = null
    this.commitLayoutChange()
  }

  resetLayoutToDefault() {
    clearSavedLayout()
    const def = getDefaultLayout()
    this.activeWalls = def.walls
    this.activeFurniture = def.furniture
    this.activeZoneFloors = {}
    this.activePatios = def.patios
    this.selectedLayoutTarget = null
    this.collisionGrid = buildCollisionGridFrom(this.activeWalls, this.activeFurniture)
    this.rebuildChairsFromActiveFurniture()
    this.renderEnvironment()
    this.notifyLayoutSelection()
  }

  renderLayoutEditOverlay() {
    if (!this.editOverlayGfx) return
    this.editOverlayGfx.clear()
    if (!this.layoutEditMode) return

    // Subtle 32x32 alignment grid across entire garden + office while Edit Layout Mode is active
    const startX = -GARDEN_PAD_X * TILE_SIZE
    const startY = -GARDEN_PAD_Y * TILE_SIZE
    this.editOverlayGfx.lineStyle(1, 0xfbbf24, 0.14)
    for (let c = -GARDEN_PAD_X; c <= MAP_COLS + GARDEN_PAD_X; c += 1) {
      this.editOverlayGfx.lineBetween(c * TILE_SIZE, startY, c * TILE_SIZE, startY + TOTAL_WORLD_HEIGHT)
    }
    for (let r = -GARDEN_PAD_Y; r <= MAP_ROWS + GARDEN_PAD_Y; r += 1) {
      this.editOverlayGfx.lineBetween(startX, r * TILE_SIZE, startX + TOTAL_WORLD_WIDTH, r * TILE_SIZE)
    }

    // Highlight selected ornament, wall, patio, or room floor zone
    if (this.selectedLayoutTarget) {
      const { kind, index, zoneId } = this.selectedLayoutTarget
      if (kind === 'zone') {
        const zone = OFFICE_ZONES.find((z) => z.id === zoneId)
        if (zone) {
          const rx = zone.bounds.x1 * TILE_SIZE
          const ry = zone.bounds.y1 * TILE_SIZE
          const rw = (zone.bounds.x2 - zone.bounds.x1 + 1) * TILE_SIZE
          const rh = (zone.bounds.y2 - zone.bounds.y1 + 1) * TILE_SIZE
          this.editOverlayGfx.fillStyle(0x10b981, 0.12)
          this.editOverlayGfx.fillRect(rx, ry, rw, rh)
          this.editOverlayGfx.lineStyle(3, 0x10b981, 0.9)
          this.editOverlayGfx.strokeRect(rx + 1, ry + 1, rw - 2, rh - 2)
        }
        return
      }
      const list =
        kind === 'wall'
          ? this.activeWalls
          : kind === 'patio'
            ? this.activePatios
            : this.activeFurniture
      const item = list[index]
      if (item) {
        const rx = item.x * TILE_SIZE
        const ry = item.y * TILE_SIZE
        const rw = item.w * TILE_SIZE
        const rh = item.h * TILE_SIZE
        const color = kind === 'patio' ? 0x38bdf8 : 0xfbbf24
        this.editOverlayGfx.fillStyle(color, 0.22)
        this.editOverlayGfx.fillRect(rx, ry, rw, rh)
        this.editOverlayGfx.lineStyle(3, color, 0.95)
        this.editOverlayGfx.strokeRect(rx + 1, ry + 1, rw - 2, rh - 2)
      }
    }
  }

  applyOfficeState(state) {
    if (!this.isReady) {
      this.pendingState = state
      return
    }
    this.selfId = state.selfId
    const incomingIds = new Set()

    const selfUser = (state.users || []).find((u) => u.id === this.selfId)
    if (selfUser && !this.executiveLockApplied) {
      this.executiveLockApplied = true
      const isBoss =
        selfUser.role === 'Super Admin' ||
        String(selfUser.username || '').toLowerCase() === 'dappkon'
      if (!isBoss) {
        for (let r = 21; r <= 30; r += 1) {
          for (let c = 10; c <= 17; c += 1) {
            if (this.collisionGrid[r]) this.collisionGrid[r][c] = true
          }
        }
      }
    }

    ;(state.users || []).forEach((user) => {
      incomingIds.add(user.id)
      this.upsertAvatar(user, user.id === this.selfId)
    })

    for (const [id] of this.avatars.entries()) {
      if (!incomingIds.has(id)) {
        this.removeAvatar(id)
      }
    }

    if (state.desks) {
      this.updateDeskClaims(state.desks)
    }

    this.recenterOnSelf()
    this.updateNameplateScales()
    const selfAvatar = this.avatars.get(this.selfId)
    if (selfAvatar) {
      this.checkZoneTransition(selfAvatar.container.x, selfAvatar.container.y)
    }
  }

  upsertAvatar(user, isSelf = false) {
    if (!this.isReady) {
      if (this.pendingState?.users) {
        const idx = this.pendingState.users.findIndex((u) => u.id === user.id)
        if (idx >= 0) {
          this.pendingState.users[idx] = { ...this.pendingState.users[idx], ...user }
        } else {
          this.pendingState.users.push(user)
        }
      }
      return null
    }
    const existing = this.avatars.get(user.id)
    if (existing) {
      existing.data = { ...existing.data, ...user }
      this.updateAvatarVisuals(existing)
      return existing
    }

    const container = this.add
      .container(user.x, user.y)
      .setDepth(5 + user.y * 0.01 + (isSelf ? 0.005 : 0))
    const proximityRing = this.add.circle(0, 6, 22, 0x22c55e, 0).setStrokeStyle(2, 0x22c55e, 0)
    const shadow = this.add.ellipse(0, 15, 22, 8, 0x000000, 0.28)

    const hash = hashString(user.id || user.username)
    const fallbackOutfitHex = ROLE_HEX_COLORS[user.role] || 0x4ca678
    const appearance = normalizeAppearance(
      user.appearance
        ? user.appearance
        : { outfitHex: fallbackOutfitHex },
      hash
    )

    const initialDir = user.direction || 'down'
    const initialSitting = Boolean(user.isSitting)
    const texKey = getOrCreateCharacterFrame(this, {
      ...appearance,
      direction: initialDir,
      step: 0,
      isSitting: initialSitting,
    })

    const initialSpriteX = initialSitting ? (initialDir === 'left' ? -2 : initialDir === 'right' ? 2 : 0) : 0
    const initialSpriteY = initialSitting ? (initialDir === 'up' ? -18 : -9) : -6
    const sprite = this.add.image(initialSpriteX, initialSpriteY, texKey)
    if (initialSitting) shadow.setVisible(false)

    container.add([
      proximityRing,
      shadow,
      sprite,
    ])

    const hitArea = this.add.circle(0, -2, 22, 0xffffff, 0.001).setInteractive({ useHandCursor: true })
    const avatarEntry = {
      id: user.id,
      isSelf,
      data: { ...user },
      appearance,
      container,
      shadow,
      sprite,
      proximityRing,
      targetX: user.x,
      targetY: user.y,
      remoteQueue: [],
      remoteSpeed: user.actorType === 'ai' ? 128 : PLAYER_SPEED,
      pendingRemoteSit: initialSitting,
      pendingRemoteDir: initialDir,
      moveGraceMs: 0,
      direction: initialDir,
      step: 0,
      isMoving: Boolean(user.isMoving),
      isSitting: initialSitting,
      walkPhase: 0,
    }

    hitArea.on('pointerdown', (pointer) => {
      const cam = this.cameras.main
      const screenX = (container.x - cam.worldView.x) * cam.zoom
      const screenY = (container.y - cam.worldView.y) * cam.zoom
      const latest = this.avatars.get(user.id)?.data || avatarEntry.data
      this.bridge.onAvatarClick?.(latest, { screenX, screenY })
      pointer.event?.stopPropagation?.()
    })
    container.add(hitArea)

    this.avatars.set(user.id, avatarEntry)
    return avatarEntry
  }

  refreshAvatarSprite(entry, step, force = false) {
    const dir = entry.direction || 'down'
    const sitting = Boolean(entry.isSitting)
    if (
      !force &&
      entry.lastRenderedDir === dir &&
      entry.step === step &&
      entry.lastRenderedSitting === sitting
    ) {
      return
    }
    entry.lastRenderedDir = dir
    entry.step = step
    entry.lastRenderedSitting = sitting
    const texKey = getOrCreateCharacterFrame(this, {
      ...entry.appearance,
      direction: dir,
      step,
      isSitting: sitting,
    })
    entry.sprite.setTexture(texKey)
    // Position character cleanly inside chair backrest (facing UP peeks over high backrest;
    // facing DOWN/SIDE nestles snugly between armrests)
    if (sitting) {
      entry.sprite.setPosition(
        dir === 'left' ? -2 : dir === 'right' ? 2 : 0,
        dir === 'up' ? -18 : -9
      )
      entry.shadow?.setVisible(false)
    } else {
      entry.sprite.setPosition(0, -6)
      entry.shadow?.setVisible(true)
    }
  }

  updateUserAppearance(userId, appearance) {
    const entry = this.avatars.get(userId)
    if (!entry || !appearance) return
    entry.appearance = normalizeAppearance(
      { ...entry.appearance, ...appearance },
      hashString(userId)
    )
    entry.data.appearance = entry.appearance
    this.refreshAvatarSprite(entry, entry.step, true)
  }

  updateAvatarVisuals(entry) {
    entry.direction = entry.data.direction || entry.direction
    if (entry.data.appearance) {
      entry.appearance = normalizeAppearance(
        { ...entry.appearance, ...entry.data.appearance },
        hashString(entry.id)
      )
    }
    this.refreshAvatarSprite(entry, entry.step, true)
  }

  updateRemoteMove(payload) {
    const entry = this.avatars.get(payload.id)
    if (!entry || entry.isSelf) return

    const nextX = Number(payload.x)
    const nextY = Number(payload.y)
    const wantsSit = Boolean(payload.isSitting)
    const nextDir = payload.direction || entry.direction

    if (Number.isFinite(Number(payload.moveSpeed))) {
      entry.remoteSpeed = Number(payload.moveSpeed)
    }

    entry.targetX = nextX
    entry.targetY = nextY
    entry.pendingRemoteSit = wantsSit
    entry.pendingRemoteDir = nextDir
    entry.data.x = nextX
    entry.data.y = nextY
    entry.data.zone = payload.zone
    entry.data.isSitting = wantsSit

    // Stand up immediately when leaving a chair
    if (entry.isSitting && !wantsSit) {
      entry.isSitting = false
    }

    const lastPt =
      entry.remoteQueue.length > 0
        ? entry.remoteQueue[entry.remoteQueue.length - 1]
        : { x: entry.container.x, y: entry.container.y }

    if (Math.hypot(nextX - lastPt.x, nextY - lastPt.y) > 1) {
      entry.remoteQueue.push({ x: nextX, y: nextY })
      // Keep queue bounded if the browser tab was backgrounded
      if (entry.remoteQueue.length > 6) {
        entry.remoteQueue.splice(0, entry.remoteQueue.length - 4)
      }
    } else if (entry.remoteQueue.length === 0) {
      entry.direction = nextDir
      entry.isSitting = wantsSit
      entry.isMoving = false
    }
  }

  updateUserStatus(payload) {
    const entry = this.avatars.get(payload.id)
    if (!entry) return
    entry.data.status = payload.status
    entry.data.statusNote = payload.statusNote
    this.updateAvatarVisuals(entry)
  }

  showEmote() {
    // Emotes are rendered as crisp vector DOM speech bubbles in VirtualOfficeHUD
  }

  removeAvatar(userId) {
    const entry = this.avatars.get(userId)
    if (!entry) return
    entry.container.destroy(true)
    this.avatars.delete(userId)
  }

  navigateSelfToWorld(worldX, worldY) {
    const selfAvatar = this.avatars.get(this.selfId)
    if (!selfAvatar) return

    const startCol = Math.floor(selfAvatar.container.x / TILE_SIZE)
    const startRow = Math.floor(selfAvatar.container.y / TILE_SIZE)
    const goalCol = Phaser.Math.Clamp(Math.floor(worldX / TILE_SIZE), 0, MAP_COLS - 1)
    const goalRow = Phaser.Math.Clamp(Math.floor(worldY / TILE_SIZE), 0, MAP_ROWS - 1)

    const path = findTilePath(this.collisionGrid, startCol, startRow, goalCol, goalRow)
    if (path.length === 0) return

    this.movePath = path
    const dest = path[path.length - 1]
    this.targetMarker.setPosition(dest.x, dest.y).setVisible(true).setScale(1)
    this.tweens.killTweensOf(this.targetMarker)
    this.tweens.add({
      targets: this.targetMarker,
      scale: 1.35,
      alpha: 0.45,
      yoyo: true,
      repeat: -1,
      duration: 450,
    })
  }

  isWalkablePoint(px, py) {
    const radius = 10
    const corners = [
      [px - radius, py - radius],
      [px + radius, py - radius],
      [px - radius, py + radius],
      [px + radius, py + radius],
    ]
    for (const [cx, cy] of corners) {
      const col = Math.floor(cx / TILE_SIZE)
      const row = Math.floor(cy / TILE_SIZE)
      if (col < 0 || col >= MAP_COLS || row < 0 || row >= MAP_ROWS) return false
      if (this.collisionGrid[row][col]) return false
    }
    return true
  }

  checkZoneTransition(x, y) {
    const zone = getZoneAtPixel(x, y)
    if (zone && zone.name !== this.currentZoneName) {
      this.currentZoneName = zone.name
      this.bridge.onZoneChange?.(zone)
    }
  }

  emitMoveNow(x, y, direction, isMoving, zoneName, isSitting = false) {
    this.bridge.onSelfMove?.({
      x: Math.round(x),
      y: Math.round(y),
      direction,
      isMoving,
      isSitting: Boolean(isSitting),
      zone: zoneName,
    })
  }

  update(time, delta) {
    if (this.isReady && this.pendingState) {
      const queued = this.pendingState
      this.pendingState = null
      this.applyOfficeState(queued)
    }

    const dt = Math.min(delta / 1000, 0.08)
    const selfAvatar = this.avatars.get(this.selfId)

    // Smooth inertia fling coasting after drag-panning
    if (this.flingVelocity && !this.dragState) {
      const cam = this.cameras.main
      cam.scrollX = cam.clampX(cam.scrollX + this.flingVelocity.vx)
      cam.scrollY = cam.clampY(cam.scrollY + this.flingVelocity.vy)
      const decay = Math.exp(-delta / 220)
      this.flingVelocity.vx *= decay
      this.flingVelocity.vy *= decay
      if (Math.hypot(this.flingVelocity.vx, this.flingVelocity.vy) < 0.25) {
        this.flingVelocity = null
      }
    }

    if (selfAvatar) {
      this.handleSeatInteract(selfAvatar)
      this.updateSelfMovement(selfAvatar, time, dt)
      this.updateNearbyChairPrompt(selfAvatar)
      this.updateProximityPeers(selfAvatar)
    }

    for (const entry of this.avatars.values()) {
      let strideRate = 10

      if (!entry.isSelf) {
        if (entry.remoteQueue.length > 0) {
          const finalWp = entry.remoteQueue[entry.remoteQueue.length - 1]
          const distToFinal = Math.hypot(
            finalWp.x - entry.container.x,
            finalWp.y - entry.container.y
          )

          if (distToFinal > 320) {
            // Instant snap after long background tab sleep or room teleport
            entry.container.setPosition(finalWp.x, finalWp.y)
            entry.remoteQueue.length = 0
            entry.isMoving = false
            entry.isSitting = entry.pendingRemoteSit
            entry.direction = entry.pendingRemoteDir
          } else {
            const baseSpeed =
              entry.remoteSpeed || (entry.data?.actorType === 'ai' ? 128 : PLAYER_SPEED)
            const queueBoost =
              entry.remoteQueue.length > 1
                ? 1 + Math.min(entry.remoteQueue.length - 1, 3) * 0.14
                : 1
            const moveSpeed = baseSpeed * queueBoost
            let remaining = moveSpeed * dt
            let movedAny = false

            while (remaining > 0 && entry.remoteQueue.length > 0) {
              const wp = entry.remoteQueue[0]
              const dx = wp.x - entry.container.x
              const dy = wp.y - entry.container.y
              const segDist = Math.hypot(dx, dy)

              if (segDist <= 0.5) {
                entry.container.setPosition(wp.x, wp.y)
                entry.remoteQueue.shift()
                continue
              }

              // Always face the exact direction of live movement
              if (Math.abs(dx) >= Math.abs(dy)) {
                entry.direction = dx >= 0 ? 'right' : 'left'
              } else {
                entry.direction = dy >= 0 ? 'down' : 'up'
              }

              movedAny = true
              if (segDist <= remaining) {
                entry.container.setPosition(wp.x, wp.y)
                entry.remoteQueue.shift()
                remaining -= segDist
              } else {
                const ratio = remaining / segDist
                entry.container.x += dx * ratio
                entry.container.y += dy * ratio
                remaining = 0
              }
            }

            if (movedAny) {
              entry.isSitting = false
              entry.isMoving = true
              entry.moveGraceMs = entry.pendingRemoteSit ? 0 : 95
              strideRate = Math.max(6.5, moveSpeed / 16)
            }

            // Reached final destination cleanly
            if (entry.remoteQueue.length === 0) {
              entry.direction = entry.pendingRemoteDir
              if (entry.pendingRemoteSit) {
                entry.isSitting = true
                entry.isMoving = false
                entry.moveGraceMs = 0
              }
            }
          }
        } else if (entry.moveGraceMs > 0) {
          // Absorb tiny network jitter between consecutive tiles so feet never flicker to idle
          entry.moveGraceMs = Math.max(0, entry.moveGraceMs - delta)
          entry.isMoving = entry.moveGraceMs > 0
          strideRate = Math.max(6.5, (entry.remoteSpeed || 128) / 16)
        } else {
          entry.isMoving = false
          entry.isSitting = entry.pendingRemoteSit
          entry.direction = entry.pendingRemoteDir
        }
      }

      // Dynamic Y-sorting so lower characters naturally appear in front
      entry.container.setDepth(5 + entry.container.y * 0.01 + (entry.isSelf ? 0.005 : 0))

      if (entry.isMoving) {
        entry.walkPhase += dt * strideRate
        const stride = Math.floor(entry.walkPhase) % 4
        this.refreshAvatarSprite(entry, stride)
      } else {
        this.refreshAvatarSprite(entry, 0)
      }
    }

    this.updateTileHover()
    this.emitWorldLabels()
  }

  emitWorldLabels() {
    if (!this.bridge.onWorldLabels || !this.cameras?.main) return
    const cam = this.cameras.main
    const zoom = cam.zoom
    const vx = cam.worldView.x
    const vy = cam.worldView.y
    const items = []

    for (const [id, entry] of this.avatars.entries()) {
      const labelOffset = entry.isSitting && entry.direction === 'up' ? 38 : 32
      items.push({
        key: `avatar-${id}`,
        screenX: (entry.container.x - vx) * zoom,
        screenY: (entry.container.y - vy) * zoom - labelOffset * zoom,
        anchorY: 'bottom',
      })
    }

    if (this.meetingBadgePos) {
      items.push({
        key: 'meeting-badge',
        screenX: (this.meetingBadgePos.x - vx) * zoom,
        screenY: (this.meetingBadgePos.y - vy) * zoom,
        anchorY: 'center',
      })
    }

    OFFICE_FURNITURE.forEach((item) => {
      if (item.type !== 'cubicle' || !item.deskId) return
      const claim = this.deskClaims[item.deskId]
      if (!claim) return
      const cx = (item.x + item.w / 2) * TILE_SIZE
      const cy = item.y * TILE_SIZE + 8
      items.push({
        key: `desk-${item.deskId}`,
        screenX: (cx - vx) * zoom,
        screenY: (cy - vy) * zoom,
        anchorY: 'center',
      })
    })

    this.bridge.onWorldLabels(items)
  }

  triggerSeatToggle() {
    const selfAvatar = this.avatars.get(this.selfId)
    if (!selfAvatar) return
    if (selfAvatar.isSitting) {
      selfAvatar.isSitting = false
      this.refreshAvatarSprite(selfAvatar, 0, true)
      this.emitMoveNow(
        selfAvatar.container.x,
        selfAvatar.container.y,
        selfAvatar.direction,
        false,
        this.currentZoneName,
        false
      )
      return
    }
    if (this.nearbyChair) {
      this.sitAtTile(
        this.nearbyChair.x,
        this.nearbyChair.y,
        this.nearbyChair.faceDir || 'up'
      )
    }
  }

  updateSelfMovement(selfAvatar, time, dt) {
    let vx = 0
    let vy = 0

    if (!this.inputFocused && !this.isDomTextInputFocused()) {
      if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= 1
      if (this.cursors.right.isDown || this.wasd.right.isDown) vx += 1
      if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= 1
      if (this.cursors.down.isDown || this.wasd.down.isDown) vy += 1
    }

    let isMoving = false

    if (vx !== 0 || vy !== 0) {
      this.movePath = []
      this.pendingSeat = null
      selfAvatar.isSitting = false
      this.targetMarker?.setVisible(false)
      if (!this.cameraFollowing) {
        this.recenterOnSelf()
      }

      const len = Math.hypot(vx, vy)
      const stepX = (vx / len) * PLAYER_SPEED * dt
      const stepY = (vy / len) * PLAYER_SPEED * dt

      const nextX = selfAvatar.container.x + stepX
      if (this.isWalkablePoint(nextX, selfAvatar.container.y)) {
        selfAvatar.container.x = nextX
      }
      const nextY = selfAvatar.container.y + stepY
      if (this.isWalkablePoint(selfAvatar.container.x, nextY)) {
        selfAvatar.container.y = nextY
      }

      isMoving = true
      if (Math.abs(vx) >= Math.abs(vy)) {
        selfAvatar.direction = vx > 0 ? 'right' : 'left'
      } else {
        selfAvatar.direction = vy > 0 ? 'down' : 'up'
      }
    } else if (this.movePath.length > 0) {
      selfAvatar.isSitting = false
      const nextNode = this.movePath[0]
      const dx = nextNode.x - selfAvatar.container.x
      const dy = nextNode.y - selfAvatar.container.y
      const dist = Math.hypot(dx, dy)

      if (dist <= PLAYER_SPEED * dt + 2) {
        selfAvatar.container.setPosition(nextNode.x, nextNode.y)
        this.movePath.shift()
        if (this.movePath.length === 0) {
          this.targetMarker?.setVisible(false)
          if (this.pendingSeat) {
            selfAvatar.direction = this.pendingSeat.faceDir || 'up'
            selfAvatar.isSitting = true
            this.pendingSeat = null
          }
        }
      } else {
        selfAvatar.container.x += (dx / dist) * PLAYER_SPEED * dt
        selfAvatar.container.y += (dy / dist) * PLAYER_SPEED * dt
        isMoving = true
        if (Math.abs(dx) >= Math.abs(dy)) {
          selfAvatar.direction = dx > 0 ? 'right' : 'left'
        } else {
          selfAvatar.direction = dy > 0 ? 'down' : 'up'
        }
      }
    }

    selfAvatar.isMoving = isMoving
    this.checkZoneTransition(selfAvatar.container.x, selfAvatar.container.y)

    const roundedX = Math.round(selfAvatar.container.x)
    const roundedY = Math.round(selfAvatar.container.y)
    const stateSignature = `${roundedX}:${roundedY}:${selfAvatar.direction}:${isMoving}:${Boolean(selfAvatar.isSitting)}`

    if (
      stateSignature !== this.lastSentState &&
      (time - this.lastMoveEmitAt >= MOVE_EMIT_INTERVAL_MS || !isMoving)
    ) {
      this.lastMoveEmitAt = time
      this.lastSentState = stateSignature
      this.emitMoveNow(
        roundedX,
        roundedY,
        selfAvatar.direction,
        isMoving,
        this.currentZoneName,
        Boolean(selfAvatar.isSitting)
      )
    }
  }

  updateProximityPeers(selfAvatar) {
    const nearbyIds = []
    const positions = []
    const cam = this.cameras.main

    for (const entry of this.avatars.values()) {
      if (entry.isSelf) continue
      const dist = Math.hypot(
        entry.container.x - selfAvatar.container.x,
        entry.container.y - selfAvatar.container.y
      )
      const isNear = dist <= PROXIMITY_RADIUS_PX
      entry.proximityRing.setStrokeStyle(2, 0x22c55e, isNear ? 0.65 : 0)
      entry.proximityRing.setFillStyle(0x22c55e, isNear ? 0.08 : 0)
      if (isNear) {
        nearbyIds.push(entry.id)
        positions.push({
          id: entry.id,
          screenX: (entry.container.x - cam.worldView.x) * cam.zoom,
          screenY: (entry.container.y - cam.worldView.y) * cam.zoom,
        })
      }
    }

    if (positions.length > 0 || this.lastProximityIdsKey !== '') {
      this.bridge.onProximityPositions?.(positions)
    }

    nearbyIds.sort()
    const key = nearbyIds.join(',')
    if (key !== this.lastProximityIdsKey) {
      this.lastProximityIdsKey = key
      this.bridge.onProximityChange?.(nearbyIds)
    }
  }

  handleSeatInteract(selfAvatar) {
    if (this.inputFocused || this.isDomTextInputFocused() || !this.interactKey) return
    if (!Phaser.Input.Keyboard.JustDown(this.interactKey)) return

    if (selfAvatar.isSitting) {
      selfAvatar.isSitting = false
      this.refreshAvatarSprite(selfAvatar, 0, true)
      this.emitMoveNow(
        selfAvatar.container.x,
        selfAvatar.container.y,
        selfAvatar.direction,
        false,
        this.currentZoneName,
        false
      )
      return
    }

    if (this.nearbyChair) {
      this.sitAtTile(
        this.nearbyChair.x,
        this.nearbyChair.y,
        this.nearbyChair.faceDir || 'up'
      )
    }
  }

  updateNearbyChairPrompt(selfAvatar) {
    let nextMode = null
    if (selfAvatar.isSitting) {
      this.nearbyChair = null
      this.seatPromptState = {
        visible: true,
        mode: 'stand',
        x: selfAvatar.container.x,
        y: selfAvatar.container.y - 46,
      }
      nextMode = 'stand'
    } else {
      let closest = null
      let bestDist = 48
      for (const chair of this.chairs) {
        if (this.isSeatOccupiedByOther(chair.x, chair.y)) continue
        const cx = chair.x * TILE_SIZE + TILE_SIZE / 2
        const cy = chair.y * TILE_SIZE + TILE_SIZE / 2
        const dist = Math.hypot(cx - selfAvatar.container.x, cy - selfAvatar.container.y)
        if (dist <= bestDist) {
          bestDist = dist
          closest = { ...chair, cx, cy }
        }
      }

      this.nearbyChair = closest
      if (closest) {
        this.seatPromptState = {
          visible: true,
          mode: 'sit',
          x: closest.cx,
          y: closest.cy - 18,
        }
        nextMode = 'sit'
      } else {
        this.seatPromptState.visible = false
      }
    }

    if (this.lastSeatPromptMode !== nextMode) {
      this.lastSeatPromptMode = nextMode
      this.bridge.onSeatPromptChange?.(nextMode)
    }
  }
}
