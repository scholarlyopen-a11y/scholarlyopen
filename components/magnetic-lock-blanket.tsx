"use client"

import { useEffect, useRef } from "react"

interface LockNode {
  baseX: number
  baseY: number
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  vAngle: number
  scale: number
  intensity: number
  zoneAlpha: number
}

/**
 * Renders a single open padlock (matching HeroGlobe's exact silhouette: rounded
 * body, keyhole circle+slot, and tall open shackle with a clear right-side gap)
 * onto a cached offscreen canvas so the full Hero grid stamps smoothly at 60fps.
 */
function createLockSprite(size: number, dpr: number, variant: "idle" | "active"): HTMLCanvasElement {
  const pad = 6
  const canvasSize = size + pad * 2
  const off = document.createElement("canvas")
  off.width = Math.ceil(canvasSize * dpr)
  off.height = Math.ceil(canvasSize * dpr)

  const octx = off.getContext("2d")
  if (!octx) return off

  octx.scale(dpr, dpr)
  octx.translate(canvasSize / 2, canvasSize / 2)

  const w = size
  const h = size * 0.65
  const bodyY = size * 0.17
  const bodyTop = bodyY - h / 2

  // Yellow (#fde047 / #facc15) -> Lime (#bef264) -> Emerald Mint (#4ade80) gradient
  const grad = octx.createLinearGradient(-w * 0.5, bodyTop - w * 0.55, w * 0.5, bodyY + h * 0.5)
  if (variant === "active") {
    grad.addColorStop(0, "#fde047")
    grad.addColorStop(0.55, "#bef264")
    grad.addColorStop(1, "#4ade80")
  } else {
    grad.addColorStop(0, "rgba(250, 204, 21, 0.24)")
    grad.addColorStop(0.55, "rgba(163, 230, 53, 0.20)")
    grad.addColorStop(1, "rgba(74, 222, 128, 0.16)")
  }

  octx.strokeStyle = grad
  octx.fillStyle = variant === "active" ? "rgba(250, 204, 21, 0.24)" : "rgba(190, 242, 100, 0.05)"
  octx.lineWidth = variant === "active" ? 1.5 : 1.15
  octx.lineCap = "round"
  octx.lineJoin = "round"

  // Rounded rectangle padlock body
  const r = Math.max(1.5, w * 0.15)
  octx.beginPath()
  if (octx.roundRect) {
    octx.roundRect(-w / 2, bodyTop, w, h, r)
  } else {
    octx.rect(-w / 2, bodyTop, w, h)
  }
  octx.fill()
  octx.stroke()

  // Keyhole (circle + slot underneath) matching HeroGlobe lock
  octx.beginPath()
  octx.arc(0, bodyY - w * 0.04, w * 0.08, 0, Math.PI * 2)
  octx.moveTo(0, bodyY + w * 0.04)
  octx.lineTo(0, bodyY + w * 0.15)
  octx.lineWidth = variant === "active" ? 1.25 : 0.95
  octx.stroke()

  // Tall open shackle: connected left, looping over top, cut short on the right leaving a crisp gap
  const leftX = -w * 0.26
  const rightX = w * 0.26
  const topY = bodyTop - w * 0.56
  const archR = w * 0.26

  octx.beginPath()
  octx.lineWidth = variant === "active" ? 1.55 : 1.15
  octx.moveTo(leftX, bodyTop)
  octx.lineTo(leftX, topY + archR)
  octx.arc(0, topY + archR, archR, Math.PI, 0, false)
  octx.lineTo(rightX, topY + w * 0.30)
  octx.stroke()

  return off
}

/**
 * Interactive Hero backdrop rendering a smooth 60fps blanket of unlocked
 * yellow-to-green padlocks pulled magnetically by cursor movement.
 */
export function MagneticLockBlanket() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const host = canvas.closest("section") || canvas.parentElement
    if (!host) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const LOCK_SIZE = 12.5
    const SPRITE_LOGICAL_SIZE = LOCK_SIZE + 12

    let width = 0
    let height = 0
    let dpr = 1
    let nodes: LockNode[] = []
    let idleSprite: HTMLCanvasElement
    let activeSprite: HTMLCanvasElement
    let animationId = 0
    let isRunning = false
    let isDestroyed = false

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      prevX: null as number | null,
      prevY: null as number | null,
      active: false,
    }

    const buildGridAndSprites = () => {
      const rect = host.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      idleSprite = createLockSprite(LOCK_SIZE, dpr, "idle")
      activeSprite = createLockSprite(LOCK_SIZE, dpr, "active")

      const globeEl = host.querySelector("[data-hero-globe]")
      let globeCenterX = 0
      let globeCenterY = 0
      let innerClearR = 0
      let outerFeatherR = 0

      if (globeEl) {
        const gRect = globeEl.getBoundingClientRect()
        globeCenterX = gRect.left - rect.left + gRect.width / 2
        globeCenterY = gRect.top - rect.top + gRect.height / 2
        innerClearR = gRect.width * 0.39
        outerFeatherR = gRect.width * 0.62
      }

      const spacingX = 36
      const spacingY = 36
      const cols = Math.ceil(width / spacingX) + 1
      const rows = Math.ceil(height / spacingY) + 1
      const offsetX = (width - (cols - 1) * spacingX) / 2
      const offsetY = (height - (rows - 1) * spacingY) / 2

      const nextNodes: LockNode[] = []
      for (let r = 0; r < rows; r++) {
        const rowShift = r % 2 === 1 ? spacingX * 0.5 : 0
        for (let c = 0; c < cols; c++) {
          const bx = offsetX + c * spacingX + rowShift - spacingX * 0.25
          const by = offsetY + r * spacingY
          if (bx < -20 || bx > width + 20) continue

          let zoneAlpha = 1
          if (outerFeatherR > innerClearR) {
            const gDist = Math.hypot(bx - globeCenterX, by - globeCenterY)
            if (gDist <= innerClearR) {
              zoneAlpha = 0
            } else if (gDist < outerFeatherR) {
              const t = (gDist - innerClearR) / (outerFeatherR - innerClearR)
              zoneAlpha = t * t * (3 - 2 * t)
            }
          }

          if (zoneAlpha <= 0.01) continue

          nextNodes.push({
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            angle: 0,
            vAngle: 0,
            scale: 1,
            intensity: 0,
            zoneAlpha,
          })
        }
      }
      nodes = nextNodes
    }

    const drawFrame = () => {
      if (isDestroyed) return
      ctx.clearRect(0, 0, width, height)

      pointer.vx *= 0.86
      pointer.vy *= 0.86

      const magnetRadius = 210
      const maxPull = 26
      const halfSprite = SPRITE_LOGICAL_SIZE / 2
      let anyMoving = pointer.active

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]
        let targetX = node.baseX
        let targetY = node.baseY
        let targetAngle = 0
        let targetScale = 1
        let targetIntensity = 0

        if (pointer.active && !prefersReducedMotion) {
          const dx = pointer.x - node.baseX
          const dy = pointer.y - node.baseY
          if (Math.abs(dx) < magnetRadius && Math.abs(dy) < magnetRadius) {
            const dist = Math.hypot(dx, dy)
            if (dist < magnetRadius) {
              const strength = Math.pow(1 - dist / magnetRadius, 1.5)
              const invDist = dist > 0.001 ? 1 / dist : 0
              const pull = Math.min(maxPull, dist * 0.34) * strength

              targetX = node.baseX + dx * invDist * pull
              targetY = node.baseY + dy * invDist * pull
              const bearing = Math.atan2(dy, dx) * 0.32
              const sweepRoll = pointer.vx * 0.015 * strength
              targetAngle = Math.max(-0.85, Math.min(0.85, bearing * strength + sweepRoll))
              targetScale = 1 + strength * 0.42
              targetIntensity = strength
            }
          }
        }

        // Skip expensive spring updates on completely settled resting nodes
        const settled =
          !pointer.active &&
          Math.abs(node.x - targetX) < 0.05 &&
          Math.abs(node.y - targetY) < 0.05 &&
          Math.abs(node.angle) < 0.003 &&
          node.intensity < 0.005

        if (!settled) {
          anyMoving = true
          node.vx = (node.vx + (targetX - node.x) * 0.15) * 0.72
          node.vy = (node.vy + (targetY - node.y) * 0.15) * 0.72
          node.x += node.vx
          node.y += node.vy

          node.vAngle = (node.vAngle + (targetAngle - node.angle) * 0.16) * 0.74
          node.angle += node.vAngle
          node.scale += (targetScale - node.scale) * 0.16
          node.intensity += (targetIntensity - node.intensity) * 0.16
        } else {
          node.x = targetX
          node.y = targetY
          node.vx = 0
          node.vy = 0
          node.angle = 0
          node.vAngle = 0
          node.scale = 1
          node.intensity = 0
        }

        // Fast GPU drawImage stamp (no per-frame gradient or path allocations)
        const zAlpha = node.zoneAlpha
        if (node.intensity > 0.01 || Math.abs(node.angle) > 0.003 || Math.abs(node.scale - 1) > 0.005) {
          ctx.save()
          ctx.translate(node.x, node.y)
          ctx.rotate(node.angle)
          ctx.scale(node.scale, node.scale)
          if (node.intensity < 0.95) {
            ctx.globalAlpha = (1 - node.intensity * 0.7) * zAlpha
            ctx.drawImage(idleSprite, -halfSprite, -halfSprite, SPRITE_LOGICAL_SIZE, SPRITE_LOGICAL_SIZE)
          }
          if (node.intensity > 0.01) {
            ctx.globalAlpha = Math.min(0.95, node.intensity) * zAlpha
            ctx.drawImage(activeSprite, -halfSprite, -halfSprite, SPRITE_LOGICAL_SIZE, SPRITE_LOGICAL_SIZE)
          }
          ctx.restore()
        } else if (zAlpha < 0.99) {
          ctx.save()
          ctx.globalAlpha = zAlpha
          ctx.drawImage(
            idleSprite,
            node.x - halfSprite,
            node.y - halfSprite,
            SPRITE_LOGICAL_SIZE,
            SPRITE_LOGICAL_SIZE
          )
          ctx.restore()
        } else {
          ctx.drawImage(
            idleSprite,
            node.x - halfSprite,
            node.y - halfSprite,
            SPRITE_LOGICAL_SIZE,
            SPRITE_LOGICAL_SIZE
          )
        }
      }

      if (anyMoving && !prefersReducedMotion) {
        animationId = requestAnimationFrame(drawFrame)
      } else {
        isRunning = false
      }
    }

    const startLoop = () => {
      if (!isRunning && !isDestroyed && !prefersReducedMotion) {
        isRunning = true
        animationId = requestAnimationFrame(drawFrame)
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return
      const rect = host.getBoundingClientRect()
      const nx = e.clientX - rect.left
      const ny = e.clientY - rect.top
      if (pointer.prevX !== null && pointer.prevY !== null) {
        pointer.vx = Math.max(-35, Math.min(35, nx - pointer.prevX))
        pointer.vy = Math.max(-35, Math.min(35, ny - pointer.prevY))
      }
      pointer.prevX = nx
      pointer.prevY = ny
      pointer.x = nx
      pointer.y = ny
      pointer.active = true
      startLoop()
    }

    const handlePointerLeave = () => {
      pointer.active = false
      pointer.prevX = null
      pointer.prevY = null
      startLoop()
    }

    buildGridAndSprites()
    drawFrame()

    const resizeObserver = new ResizeObserver(() => {
      buildGridAndSprites()
      drawFrame()
    })
    resizeObserver.observe(host)

    host.addEventListener("pointermove", handlePointerMove as EventListener)
    host.addEventListener("pointerleave", handlePointerLeave as EventListener)

    return () => {
      isDestroyed = true
      cancelAnimationFrame(animationId)
      resizeObserver.disconnect()
      host.removeEventListener("pointermove", handlePointerMove as EventListener)
      host.removeEventListener("pointerleave", handlePointerLeave as EventListener)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}
