import {
  TILE_SIZE,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  GARDEN_PAD_X,
  GARDEN_PAD_Y,
  TOTAL_WORLD_WIDTH,
  TOTAL_WORLD_HEIGHT,
  OFFICE_ZONES,
  WALL_SEGMENTS,
  OFFICE_DOORWAYS,
  OFFICE_FURNITURE,
  OUTDOOR_PATIOS,
  OUTDOOR_TREES,
  OUTDOOR_BUSHES,
  OUTDOOR_FLOWERS,
} from './officeMapConfig'
import {
  ensureChairSpriteAtlas,
  getOrCreateArmchairTextures,
  getOrCreateSofaTextures,
} from './chairSpriteAtlas'
import {
  getOrCreateDevDeskTexture,
  getOrCreateExecutiveDeskTexture,
  getOrCreateCreativeDeskTexture,
} from './devDeskAtlas'

function drawWallSegment(scene, gfx, wall) {
  const wx = wall.x * TILE_SIZE
  const wy = wall.y * TILE_SIZE
  const ww = wall.w * TILE_SIZE
  const wh = wall.h * TILE_SIZE
  const isHorizontalWall = wall.w >= wall.h || wall.h === 2
  const capHeight = wall.h >= 2 ? 14 : 10

  // Ambient floor drop shadow beneath 2.5D wall base
  gfx.fillStyle(0x000000, scene.isDark ? 0.34 : 0.14)
  gfx.fillRect(wx + 2, wy + 7, ww, wh + 3)
  if (isHorizontalWall) {
    gfx.fillStyle(0x000000, scene.isDark ? 0.18 : 0.08)
    gfx.fillRect(wx, wy + wh, ww, 9)
  }

  const outlineColor = 0x3a3d45
  const capColor = scene.isDark ? 0x454b56 : 0xf3f1f7
  const plasterFace = scene.isDark ? 0x353a44 : 0xdedae6
  const plasterTex = scene.isDark ? 0x2f343e : 0xd5d0de
  const plasterBaseboard = scene.isDark ? 0x262a31 : 0xc3becf

  if (wall.exterior) {
    gfx.fillStyle(scene.isDark ? 0x5c4d45 : 0x9a8272, 1)
    gfx.fillRect(wx, wy + capHeight, ww, wh - capHeight)

    gfx.fillStyle(scene.isDark ? 0x473a34 : 0x826b5c, 1)
    for (let rowY = wy + capHeight + 3; rowY < wy + wh - 4; rowY += 7) {
      const offset = Math.floor((rowY - wy) / 7) % 2 === 0 ? 2 : 9
      for (let bx = wx + offset; bx < wx + ww - 8; bx += 16) {
        gfx.fillRect(bx, rowY, 12, 4)
      }
    }
    gfx.fillStyle(scene.isDark ? 0x3b302b : 0x745f51, 1)
    gfx.fillRect(wx, wy + wh - 4, ww, 4)

    gfx.fillStyle(capColor, 1)
    gfx.fillRect(wx, wy, ww, capHeight)
    gfx.lineStyle(2, outlineColor, 0.92)
    gfx.strokeRect(wx, wy, ww, wh)
    gfx.lineBetween(wx, wy + capHeight, wx + ww, wy + capHeight)
  } else if (isHorizontalWall) {
    const faceY = wy + capHeight
    const faceH = wh - capHeight

    gfx.fillStyle(plasterFace, 1)
    gfx.fillRect(wx, faceY, ww, faceH)

    // Subtle woven plaster panel texture (matching Attachment 2)
    gfx.fillStyle(plasterTex, 1)
    for (let py = faceY + 4; py < wy + wh - 6; py += 8) {
      for (let px = wx + ((py / 8) % 2 === 0 ? 4 : 8); px < wx + ww - 6; px += 8) {
        gfx.fillRect(px, py, 4, 4)
      }
    }

    // Baseboard trim
    gfx.fillStyle(plasterBaseboard, 1)
    gfx.fillRect(wx, wy + wh - 5, ww, 5)

    // Crisp 3D top cap
    gfx.fillStyle(capColor, 1)
    gfx.fillRect(wx, wy, ww, capHeight)

    gfx.lineStyle(2, outlineColor, 0.9)
    gfx.strokeRect(wx, wy, ww, wh)
    gfx.lineBetween(wx, faceY, wx + ww, faceY)

    // Clean recessed doorway jamb end accents where wall opens into a corridor
    if (wall.doorRight) {
      gfx.fillStyle(outlineColor, 0.92)
      gfx.fillRect(wx + ww - 3, wy, 3, wh)
    }
    if (wall.doorLeft) {
      gfx.fillStyle(outlineColor, 0.92)
      gfx.fillRect(wx, wy, 3, wh)
    }
  } else {
    // Vertical wall edge-on top cap
    gfx.fillStyle(capColor, 1)
    gfx.fillRect(wx, wy, ww, wh)
    gfx.fillStyle(plasterFace, 1)
    gfx.fillRect(wx + ww - 6, wy, 6, wh)
    gfx.lineStyle(2, outlineColor, 0.88)
    gfx.strokeRect(wx, wy, ww, wh)
  }

  if (wall.windows) {
    const winH = wall.h >= 2 ? 32 : 16
    const winY = wall.h >= 2 ? wy + capHeight + 8 : wy + 6
    wall.windows.forEach((winCol) => {
      const gx = winCol * TILE_SIZE + 4
      gfx.fillStyle(outlineColor, 1)
      gfx.fillRect(gx - 2, winY - 2, 56, winH + 4)
      gfx.fillStyle(0xf8fafc, 1)
      gfx.fillRect(gx, winY, 52, winH)
      const glassColor = scene.isDark ? 0x38bdf8 : 0xbae6fd
      const glintColor = scene.isDark ? 0x7dd3fc : 0xe0f2fe
      gfx.fillStyle(glassColor, 1)
      gfx.fillRect(gx + 2, winY + 2, 22, winH - 4)
      gfx.fillRect(gx + 28, winY + 2, 22, winH - 4)
      gfx.fillStyle(glintColor, 1)
      gfx.fillRect(gx + 4, winY + 4, 8, Math.max(4, Math.floor(winH * 0.35)))
      gfx.fillRect(gx + 30, winY + 4, 8, Math.max(4, Math.floor(winH * 0.35)))
    })
  }
}

function renderFurnitureItem(scene, gfx, item, hashString) {
  const x = item.x * TILE_SIZE
  const y = item.y * TILE_SIZE
  const w = item.w * TILE_SIZE
  const h = item.h * TILE_SIZE
  const cx = x + w / 2
  const cy = y + h / 2
  const tint = scene.isDark ? 0xb8c0cc : 0xffffff

  switch (item.type) {
    case 'cubicle': {
      const isCoolWing = item.x >= 35
      const keyMap = isCoolWing
        ? {
            blue: 'vo_cubicle_cool_blue',
            green: 'vo_cubicle_cool_green',
            white: 'vo_cubicle_cool_white',
            code: 'vo_cubicle_cool_code',
          }
        : {
            blue: 'vo_cubicle_blue',
            green: 'vo_cubicle_green',
            white: 'vo_cubicle_white',
            code: 'vo_cubicle_code',
          }
      const texKey =
        keyMap[item.variant] || (isCoolWing ? 'vo_cubicle_cool_blue' : 'vo_cubicle_blue')
      const spr = scene.add.image(cx, cy, texKey).setTint(tint)
      if (item.facing === 'down') {
        spr.setFlipY(true)
      }
      scene.furnitureLayer.add(spr)

      if (item.deskId) {
        const idx = hashString(item.deskId) % 4
        if (idx === 1) {
          scene.furnitureLayer.add(
            scene.add.image(x + 68, y + 36, 'vo_desk_laptop').setTint(tint)
          )
        } else if (idx === 2) {
          scene.furnitureLayer.add(
            scene.add.image(x + 70, y + 38, 'vo_prop_mug').setTint(tint)
          )
        } else if (idx === 3) {
          scene.furnitureLayer.add(
            scene.add.image(x + 68, y + 36, 'vo_prop_notebooks').setTint(tint)
          )
        }
      }
      break
    }

    case 'creativeDesk': {
      const texKey = getOrCreateCreativeDeskTexture(scene, item.variant || 'figma')
      const deskSprY = y + TILE_SIZE - 18
      const spr = scene.add.image(cx, deskSprY, texKey).setTint(tint)
      if (item.seatTile) {
        spr.setInteractive({ useHandCursor: true })
        spr.on('pointerover', () => spr.setTint(0xf5d0fe))
        spr.on('pointerout', () => spr.setTint(tint))
        spr.on('pointerdown', (pointer) => {
          if (scene.layoutEditMode) return
          scene.sitAtTile(
            item.seatTile.x,
            item.seatTile.y,
            item.seatTile.faceDir || 'up'
          )
          pointer.event?.stopPropagation?.()
        })
      }
      scene.furnitureLayer.add(spr)
      break
    }

    case 'devDesk': {
      const texKey = getOrCreateDevDeskTexture(scene, item.variant || 'ide')
      // Bottom of 36px-tall sprite aligns flush with (y + 1) * TILE_SIZE
      const deskSprY = y + TILE_SIZE - 18
      const spr = scene.add.image(cx, deskSprY, texKey).setTint(tint)
      if (item.seatTile) {
        spr.setInteractive({ useHandCursor: true })
        spr.on('pointerover', () => spr.setTint(0xdbeafe))
        spr.on('pointerout', () => spr.setTint(tint))
        spr.on('pointerdown', (pointer) => {
          if (scene.layoutEditMode) return
          scene.sitAtTile(
            item.seatTile.x,
            item.seatTile.y,
            item.seatTile.faceDir || 'up'
          )
          pointer.event?.stopPropagation?.()
        })
      }
      scene.furnitureLayer.add(spr)
      break
    }

    case 'swivelChair':
    case 'orangeChair':
    case 'devChair': {
      const variant =
        item.type === 'orangeChair'
          ? 'orange'
          : item.type === 'devChair'
            ? 'dev'
            : 'swivel'
      const dir = item.faceDir || (variant === 'orange' ? 'down' : 'up')
      const hoverTint =
        variant === 'orange'
          ? 0xfde68a
          : variant === 'dev'
            ? 0xbae6fd
            : 0xa7f3d0
      const baseKey = `vo_chair_${variant}_${dir}_base`
      const fgKey = `vo_chair_${variant}_${dir}_fg`
      const chairY = cy - 2

      const baseSpr = scene.add
        .image(cx, chairY, baseKey)
        .setTint(tint)
        .setInteractive({ useHandCursor: true })

      // Foreground layer sits above a seated avatar at `cy`, yet below any avatar walking south of the chair
      const fgSpr = scene.add
        .image(cx, chairY, fgKey)
        .setTint(tint)
        .setDepth(5 + (cy + 8) * 0.01)

      const onOver = () => {
        baseSpr.setTint(hoverTint)
        fgSpr.setTint(hoverTint)
      }
      const onOut = () => {
        baseSpr.setTint(tint)
        fgSpr.setTint(tint)
      }
      const onDown = (pointer) => {
        if (scene.layoutEditMode) return
        scene.sitAtTile(item.x, item.y, dir)
        pointer.event?.stopPropagation?.()
      }

      baseSpr.on('pointerover', onOver)
      baseSpr.on('pointerout', onOut)
      baseSpr.on('pointerdown', onDown)

      scene.furnitureLayer.add(baseSpr)
      scene.chairOverlaySprites.push(fgSpr)
      break
    }

    case 'plant': {
      scene.furnitureLayer.add(scene.add.image(cx, cy - 4, 'vo_plant').setTint(tint))
      break
    }

    case 'executiveDesk': {
      const texKey = getOrCreateExecutiveDeskTexture(scene)
      const spr = scene.add.image(cx, cy, texKey).setTint(tint)
      if (item.seatTile) {
        spr.setInteractive({ useHandCursor: true })
        spr.on('pointerover', () => spr.setTint(0xfef3c7))
        spr.on('pointerout', () => spr.setTint(tint))
        spr.on('pointerdown', (pointer) => {
          scene.sitAtTile(item.seatTile.x, item.seatTile.y, item.seatTile.faceDir || 'down')
          pointer.event?.stopPropagation?.()
        })
      }
      scene.furnitureLayer.add(spr)
      break
    }

    case 'lamp': {
      const tex = item.variant === 'blue' ? 'vo_lamp_blue' : 'vo_lamp_red'
      const glowColor = item.variant === 'blue' ? 0x60a5fa : 0xfbbf24
      const halo = scene.add
        .circle(cx, cy - 6, 30, glowColor, scene.isDark ? 0.2 : 0.1)
        .setDepth(1)
      scene.tweens.add({
        targets: halo,
        alpha: scene.isDark ? 0.28 : 0.14,
        scale: 1.08,
        duration: 1800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
      const spr = scene.add.image(cx, cy - 6, tex)
      scene.furnitureLayer.add([halo, spr])
      break
    }

    case 'vending': {
      scene.furnitureLayer.add(scene.add.image(cx, cy - 2, 'vo_vending').setTint(tint))
      break
    }

    case 'bookshelf': {
      scene.furnitureLayer.add(scene.add.image(cx, cy - 2, 'vo_bookshelf').setTint(tint))
      break
    }

    case 'coffeeBar': {
      scene.furnitureLayer.add(scene.add.image(cx, cy, 'vo_coffee_bar').setTint(tint))
      break
    }

    case 'watercooler': {
      scene.furnitureLayer.add(scene.add.image(cx, cy - 6, 'vo_watercooler').setTint(tint))
      break
    }

    case 'wallMonitor': {
      const mountY = item.h >= 2 ? y + 38 : cy
      scene.furnitureLayer.add(scene.add.image(cx, mountY, 'vo_wall_chart'))
      break
    }

    case 'wallArt': {
      const mountY = item.h >= 2 ? y + 38 : cy
      scene.furnitureLayer.add(scene.add.image(cx, mountY, 'vo_wall_art'))
      break
    }

    case 'wallClock': {
      const mountY = item.h >= 2 ? y + 34 : cy
      scene.furnitureLayer.add(scene.add.image(cx, mountY, 'vo_wall_clock'))
      break
    }

    case 'noticeBoard': {
      const mountY = item.h >= 2 ? y + 38 : cy
      scene.furnitureLayer.add(scene.add.image(cx, mountY, 'vo_notice_board'))
      break
    }

    case 'bench': {
      const spr = scene.add
        .image(cx, cy - 2, 'vo_bench')
        .setDisplaySize(60, 38)
        .setTint(tint)
        .setInteractive({ useHandCursor: true })
      spr.on('pointerover', () => spr.setTint(0xa7f3d0))
      spr.on('pointerout', () => spr.setTint(tint))
      spr.on('pointerdown', (pointer) => {
        if (scene.layoutEditMode) return
        const seatCol = pointer.worldX < cx ? item.x : item.x + 1
        scene.sitAtTile(seatCol, item.y, item.faceDir || 'down')
        pointer.event?.stopPropagation?.()
      })
      scene.furnitureLayer.add(spr)
      break
    }

    case 'meetingTable':
    case 'diningTable':
    case 'coffeeTable': {
      const topWood = scene.isDark ? 0x9c7b56 : 0xd0b38d
      const edgeWood = scene.isDark ? 0x705539 : 0xa88a64
      const hiWood = scene.isDark ? 0xb08d66 : 0xdec4a1

      gfx.fillStyle(0x000000, 0.16)
      gfx.fillRect(x + 4, y + 7, w - 6, h - 4)
      gfx.fillStyle(0x3a3d45, 1)
      gfx.fillRect(x + 2, y + 2, w - 4, h - 4)
      gfx.fillStyle(topWood, 1)
      gfx.fillRect(x + 4, y + 4, w - 8, h - 12)
      gfx.fillStyle(hiWood, 1)
      gfx.fillRect(x + 4, y + 4, w - 8, 3)
      gfx.fillStyle(edgeWood, 1)
      gfx.fillRect(x + 4, y + h - 8, w - 8, 4)
      break
    }

    case 'sofa': {
      const dir = item.faceDir || 'down'
      const { baseKey, fgKey } = getOrCreateSofaTextures(scene, item.w, item.h)
      const seatRow = item.h >= 2 ? item.y + 1 : item.y
      const seatCenterY = seatRow * TILE_SIZE + TILE_SIZE / 2

      const baseSpr = scene.add
        .image(cx, cy, baseKey)
        .setTint(tint)
        .setInteractive({ useHandCursor: true })
      const fgSpr = scene.add
        .image(cx, cy, fgKey)
        .setTint(tint)
        .setDepth(5 + (seatCenterY + 8) * 0.01)

      baseSpr.on('pointerover', () => {
        baseSpr.setTint(0xd1fae5)
        fgSpr.setTint(0xd1fae5)
      })
      baseSpr.on('pointerout', () => {
        baseSpr.setTint(tint)
        fgSpr.setTint(tint)
      })
      baseSpr.on('pointerdown', (pointer) => {
        if (scene.layoutEditMode) return
        const clickedCol = Math.floor(pointer.worldX / TILE_SIZE)
        const seatCol = Math.max(item.x, Math.min(item.x + item.w - 1, clickedCol))
        scene.sitAtTile(seatCol, seatRow, dir)
        pointer.event?.stopPropagation?.()
      })

      scene.furnitureLayer.add(baseSpr)
      scene.chairOverlaySprites.push(fgSpr)
      break
    }

    case 'armchair': {
      const dir = item.faceDir || 'down'
      const { baseKey, fgKey } = getOrCreateArmchairTextures(scene, item.color || 0x8c78b3, dir)
      const baseSpr = scene.add
        .image(cx, cy - 2, baseKey)
        .setTint(tint)
        .setInteractive({ useHandCursor: true })
      const fgSpr = scene.add
        .image(cx, cy - 2, fgKey)
        .setTint(tint)
        .setDepth(5 + (cy + 8) * 0.01)

      baseSpr.on('pointerover', () => {
        baseSpr.setTint(0xd1fae5)
        fgSpr.setTint(0xd1fae5)
      })
      baseSpr.on('pointerout', () => {
        baseSpr.setTint(tint)
        fgSpr.setTint(tint)
      })
      baseSpr.on('pointerdown', (pointer) => {
        scene.sitAtTile(item.x, item.y, dir)
        pointer.event?.stopPropagation?.()
      })

      scene.furnitureLayer.add(baseSpr)
      scene.chairOverlaySprites.push(fgSpr)
      break
    }

    case 'rug': {
      const rugColor = item.color || 0xc8a45c
      gfx.fillStyle(0xe8dfd0, 0.9)
      for (let fy = y + 4; fy < y + h - 4; fy += 4) {
        gfx.fillRect(x, fy, 3, 2)
        gfx.fillRect(x + w - 3, fy, 3, 2)
      }
      gfx.fillStyle(0x3a3d45, 0.72)
      gfx.fillRect(x + 2, y + 2, w - 4, h - 4)
      gfx.fillStyle(rugColor, scene.isDark ? 0.55 : 0.88)
      gfx.fillRect(x + 4, y + 4, w - 8, h - 8)
      gfx.lineStyle(2, 0xe8dfd0, 0.85)
      gfx.strokeRect(x + 8, y + 8, w - 16, h - 16)
      break
    }

    case 'whiteboard': {
      const wbY = item.h >= 2 ? y + 20 : y + 2
      gfx.fillStyle(0x23242b, 1)
      gfx.fillRect(x + 2, wbY, w - 4, 28)
      gfx.fillStyle(0xffffff, 1)
      gfx.fillRect(x + 5, wbY + 3, w - 10, 21)
      // Subtle sprint diagram / code architecture sketch on whiteboard
      gfx.fillStyle(0x94a3b8, 0.7)
      gfx.fillRect(x + 9, wbY + 7, 18, 4)
      gfx.fillStyle(0x38bdf8, 0.8)
      gfx.fillRect(x + 32, wbY + 7, 22, 4)
      gfx.fillStyle(0x10b981, 0.8)
      gfx.fillRect(x + 9, wbY + 14, 34, 3)
      gfx.fillStyle(0x64748b, 1)
      gfx.fillRect(x + 4, wbY + 25, w - 8, 3)

      const wbZone = scene.add
        .rectangle(cx, wbY + 14, w, 30, 0x10b981, 0)
        .setInteractive({ useHandCursor: true })
      wbZone.on('pointerover', () => wbZone.setFillStyle(0x10b981, 0.22))
      wbZone.on('pointerout', () => wbZone.setFillStyle(0x10b981, 0))
      wbZone.on('pointerdown', (pointer) => {
        scene.bridge.onWhiteboardClick?.()
        pointer.event?.stopPropagation?.()
      })
      scene.furnitureLayer.add(wbZone)
      break
    }

    default:
      break
  }
}

/**
 * Renders the static architectural environment (grass, patios, room floors,
 * carpets, doorways, 2.5D walls, furniture sprites, shrubs, and animated trees).
 */
export function renderOfficeEnvironment(scene, hashString) {
  ensureChairSpriteAtlas(scene)
  scene.mapLayer.removeAll(true)
  scene.furnitureLayer.removeAll(true)
  scene.decorOverlayLayer.removeAll(true)
  if (Array.isArray(scene.chairOverlaySprites)) {
    scene.chairOverlaySprites.forEach((spr) => spr.destroy())
  }
  scene.chairOverlaySprites = []

  const suffix = scene.isDark ? 'night' : 'day'
  scene.cameras.main.setBackgroundColor(scene.isDark ? 0x283d2b : 0x5e8260)

  const lawn = scene.add
    .tileSprite(
      -GARDEN_PAD_X * TILE_SIZE,
      -GARDEN_PAD_Y * TILE_SIZE,
      TOTAL_WORLD_WIDTH,
      TOTAL_WORLD_HEIGHT,
      `vo_grass_${suffix}`
    )
    .setOrigin(0, 0)
  scene.mapLayer.add(lawn)

  OUTDOOR_FLOWERS.forEach((f) => {
    const flower = scene.add
      .image(f.x * TILE_SIZE + 16, f.y * TILE_SIZE + 16, 'vo_flower')
      .setAlpha(scene.isDark ? 0.55 : 0.95)
    scene.mapLayer.add(flower)
  })

  const patioShadowGfx = scene.add.graphics()
  scene.mapLayer.add(patioShadowGfx)

  const activePatios = Array.isArray(scene.activePatios) ? scene.activePatios : OUTDOOR_PATIOS
  const patioTileSet = new Set()
  activePatios.forEach((patio) => {
    const pw = Math.max(1, patio.w || 1)
    const ph = Math.max(1, patio.h || 1)
    for (let r = patio.y; r < patio.y + ph; r += 1) {
      for (let c = patio.x; c < patio.x + pw; c += 1) {
        patioTileSet.add(`${c},${r}`)
      }
    }
  })

  const patioBorder = scene.add.graphics()
  patioBorder.lineStyle(2, scene.isDark ? 0x262626 : 0x8c8577, 0.85)

  patioTileSet.forEach((key) => {
    const [c, r] = key.split(',').map(Number)
    const px = c * TILE_SIZE
    const py = r * TILE_SIZE
    const hasTop = patioTileSet.has(`${c},${r - 1}`)
    const hasBottom = patioTileSet.has(`${c},${r + 1}`)
    const hasLeft = patioTileSet.has(`${c - 1},${r}`)
    const hasRight = patioTileSet.has(`${c + 1},${r}`)

    if (!hasRight) {
      patioShadowGfx.fillStyle(0x000000, 0.16)
      patioShadowGfx.fillRect(px + TILE_SIZE, py + 4, 3, TILE_SIZE)
    }
    if (!hasBottom) {
      patioShadowGfx.fillStyle(0x000000, 0.16)
      patioShadowGfx.fillRect(px + 3, py + TILE_SIZE, TILE_SIZE, 4)
    }

    const tileSpr = scene.add
      .tileSprite(px, py, TILE_SIZE, TILE_SIZE, `vo_patio_${suffix}`)
      .setOrigin(0, 0)
    scene.mapLayer.add(tileSpr)

    if (!hasTop) patioBorder.lineBetween(px, py, px + TILE_SIZE, py)
    if (!hasBottom) patioBorder.lineBetween(px, py + TILE_SIZE, px + TILE_SIZE, py + TILE_SIZE)
    if (!hasLeft) patioBorder.lineBetween(px, py, px, py + TILE_SIZE)
    if (!hasRight) patioBorder.lineBetween(px + TILE_SIZE, py, px + TILE_SIZE, py + TILE_SIZE)
  })
  scene.mapLayer.add(patioBorder)

  const floorTexByStyle = {
    'stone-tile': `vo_stone_${suffix}`,
    'cream-grid': `vo_cream_${suffix}`,
    'wood-plank': `vo_wood_${suffix}`,
    'terracotta-tile': `vo_terracotta_${suffix}`,
    'executive-dark': 'vo_slate_night',
    slate: `vo_slate_${suffix}`,
    patio: `vo_patio_${suffix}`,
  }

  OFFICE_ZONES.forEach((zone) => {
    if (zone.isOutdoorFallback) return
    const { x1, y1, x2, y2 } = zone.bounds
    const px = x1 * TILE_SIZE
    const py = y1 * TILE_SIZE
    const pw = (x2 - x1 + 1) * TILE_SIZE
    const ph = (y2 - y1 + 1) * TILE_SIZE

    const effectiveStyle = scene.activeZoneFloors?.[zone.id] || zone.floorStyle
    const texKey = floorTexByStyle[effectiveStyle] || `vo_stone_${suffix}`
    const roomTile = scene.add.tileSprite(px, py, pw, ph, texKey).setOrigin(0, 0)
    scene.mapLayer.add(roomTile)

    if (zone.subFloor) {
      const sx = zone.subFloor.x * TILE_SIZE
      const sy = zone.subFloor.y * TILE_SIZE
      const sw = zone.subFloor.w * TILE_SIZE
      const sh = zone.subFloor.h * TILE_SIZE
      const subTile = scene.add
        .tileSprite(sx, sy, sw, sh, `vo_slate_${suffix}`)
        .setOrigin(0, 0)
      scene.mapLayer.add(subTile)
    }

    if (zone.carpets) {
      zone.carpets.forEach((carpet) => {
        const cx = carpet.x * TILE_SIZE
        const cy = carpet.y * TILE_SIZE
        const cw = carpet.w * TILE_SIZE
        const ch = carpet.h * TILE_SIZE
        const carpetSprite = scene.add
          .tileSprite(cx, cy, cw, ch, `vo_carpet_${suffix}`)
          .setOrigin(0, 0)
        const carpetBorder = scene.add.graphics()
        carpetBorder.lineStyle(2, scene.isDark ? 0x455046 : 0x6b7466, 1)
        carpetBorder.strokeRect(cx, cy, cw, ch)
        scene.mapLayer.add([carpetSprite, carpetBorder])
      })
    }
  })

  const doorwayGfx = scene.add.graphics()
  OFFICE_DOORWAYS.forEach((door) => {
    const dx = door.x * TILE_SIZE
    const dy = door.y * TILE_SIZE
    const dw = door.w * TILE_SIZE
    const dh = door.h * TILE_SIZE

    // Extend seamless floor tiles inside the 2-tile doorway so entrances look open & 3D
    if (door.orientation === 'h' && door.h >= 2) {
      const northKey = floorTexByStyle[door.floorStyle] || `vo_cream_${suffix}`
      const southKey = floorTexByStyle[door.floorStyleSouth || door.floorStyle] || `vo_stone_${suffix}`
      scene.mapLayer.add(scene.add.tileSprite(dx, dy, dw, TILE_SIZE, northKey).setOrigin(0, 0))
      scene.mapLayer.add(
        scene.add.tileSprite(dx, dy + TILE_SIZE, dw, dh - TILE_SIZE, southKey).setOrigin(0, 0)
      )
      // Soft architectural threshold depth shadows along doorway sides
      doorwayGfx.fillStyle(0x000000, scene.isDark ? 0.22 : 0.08)
      doorwayGfx.fillRect(dx, dy, 4, dh)
      doorwayGfx.fillRect(dx + dw - 4, dy, 4, dh)
      doorwayGfx.fillStyle(scene.isDark ? 0x262a31 : 0x3a3d45, 0.24)
      doorwayGfx.fillRect(dx + 2, dy + TILE_SIZE - 1, dw - 4, 2)
    } else {
      const tileKey = floorTexByStyle[door.floorStyle] || `vo_stone_${suffix}`
      scene.mapLayer.add(scene.add.tileSprite(dx, dy, dw, dh, tileKey).setOrigin(0, 0))
      doorwayGfx.fillStyle(0x000000, scene.isDark ? 0.2 : 0.07)
      doorwayGfx.fillRect(dx, dy, dw, 3)
      doorwayGfx.fillRect(dx, dy + dh - 3, dw, 3)
    }
  })
  scene.mapLayer.add(doorwayGfx)

  const activeWalls = Array.isArray(scene.activeWalls) ? scene.activeWalls : WALL_SEGMENTS
  const activeFurniture = Array.isArray(scene.activeFurniture) ? scene.activeFurniture : OFFICE_FURNITURE

  const wallGfx = scene.add.graphics()
  activeWalls.forEach((wall) => drawWallSegment(scene, wallGfx, wall))
  scene.mapLayer.add(wallGfx)

  const furnGfx = scene.add.graphics()
  scene.furnitureLayer.add(furnGfx)
  activeFurniture.forEach((item) => renderFurnitureItem(scene, furnGfx, item, hashString))

  const meetingZone = OFFICE_ZONES.find((z) => z.tableBadge)
  scene.meetingBadgePos = meetingZone?.tableBadge || null

  const spriteTint = scene.isDark ? 0x9ab09e : 0xffffff
  OUTDOOR_BUSHES.forEach((b) => {
    const bush = scene.add
      .image(b.x * TILE_SIZE + 16, b.y * TILE_SIZE + 16, 'vo_bush')
      .setTint(spriteTint)
    scene.furnitureLayer.add(bush)
  })

  OUTDOOR_TREES.forEach((t, idx) => {
    const tree = scene.add
      .image(t.x * TILE_SIZE + 16, t.y * TILE_SIZE + 8, 'vo_tree')
      .setTint(spriteTint)
    scene.tweens.add({
      targets: tree,
      angle: { from: -1.3, to: 1.3 },
      duration: 2400 + (idx % 5) * 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: (idx % 4) * 280,
    })
    scene.decorOverlayLayer.add(tree)
  })
}
