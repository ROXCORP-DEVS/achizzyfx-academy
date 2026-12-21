import { useEffect, useRef } from 'react'

type Node = {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  opacity: number
  pulseSpeed: number
  pulseOffset: number
}

const NODE_COUNT = 40
const CONNECTION_DISTANCE = 150
const GOLD = { r: 212, g: 175, b: 55 }
const EMERALD = { r: 24, g: 183, b: 107 }

export function KnowledgeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const nodesRef = useRef<Node[]>([])
  const mouseRef = useRef({ x: -1000, y: -1000 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    function resize() {
      const dpr = window.devicePixelRatio || 1
      canvas!.width = canvas!.offsetWidth * dpr
      canvas!.height = canvas!.offsetHeight * dpr
      ctx!.scale(dpr, dpr)
    }

    function initNodes() {
      const w = canvas!.offsetWidth
      const h = canvas!.offsetHeight
      nodesRef.current = Array.from({ length: NODE_COUNT }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2,
        pulseSpeed: Math.random() * 0.02 + 0.005,
        pulseOffset: Math.random() * Math.PI * 2,
      }))
    }

    function draw(time: number) {
      const w = canvas!.offsetWidth
      const h = canvas!.offsetHeight
      ctx!.clearRect(0, 0, w, h)

      const nodes = nodesRef.current
      const mouse = mouseRef.current

      for (const node of nodes) {
        node.x += node.vx
        node.y += node.vy

        if (node.x < 0 || node.x > w) node.vx *= -1
        if (node.y < 0 || node.y > h) node.vy *= -1

        const dx = mouse.x - node.x
        const dy = mouse.y - node.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 200) {
          const force = (200 - dist) / 200 * 0.01
          node.vx += dx * force * 0.1
          node.vy += dy * force * 0.1
        }

        node.vx *= 0.99
        node.vy *= 0.99
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < CONNECTION_DISTANCE) {
            const alpha = (1 - dist / CONNECTION_DISTANCE) * 0.15
            const useGold = i % 3 !== 0
            const c = useGold ? GOLD : EMERALD
            ctx!.beginPath()
            ctx!.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`
            ctx!.lineWidth = 0.5
            ctx!.moveTo(nodes[i].x, nodes[i].y)
            ctx!.lineTo(nodes[j].x, nodes[j].y)
            ctx!.stroke()
          }
        }
      }

      for (const node of nodes) {
        const pulse = Math.sin(time * node.pulseSpeed + node.pulseOffset) * 0.3 + 0.7
        const r = node.radius * pulse
        const isGold = Math.random() > 0.3
        const c = isGold ? GOLD : EMERALD

        ctx!.beginPath()
        ctx!.arc(node.x, node.y, r + 4, 0, Math.PI * 2)
        ctx!.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${node.opacity * 0.1 * pulse})`
        ctx!.fill()

        ctx!.beginPath()
        ctx!.arc(node.x, node.y, r, 0, Math.PI * 2)
        ctx!.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${node.opacity * pulse})`
        ctx!.fill()
      }

      animRef.current = requestAnimationFrame(draw)
    }

    function handleMouse(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect()
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    function handleLeave() {
      mouseRef.current = { x: -1000, y: -1000 }
    }

    resize()
    initNodes()
    animRef.current = requestAnimationFrame(draw)

    canvas.addEventListener('mousemove', handleMouse)
    canvas.addEventListener('mouseleave', handleLeave)
    window.addEventListener('resize', () => { resize() })

    return () => {
      cancelAnimationFrame(animRef.current)
      canvas.removeEventListener('mousemove', handleMouse)
      canvas.removeEventListener('mouseleave', handleLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-auto"
      style={{ opacity: 0.6 }}
      aria-hidden="true"
    />
  )
}
