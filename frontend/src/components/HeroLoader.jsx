import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'

import { motionPress } from '../lib/utils'

export default function HeroLoader({
  active,
  scrollYProgress,
  onEnter,
  forceOpacity = null,
  forceScale = null,
  forceY = null,
}) {
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const mouseX = useMotionValue(50)
  const mouseY = useMotionValue(50)
  const springX = useSpring(rotateX, { stiffness: 150, damping: 20 })
  const springY = useSpring(rotateY, { stiffness: 150, damping: 20 })
  const stageRef = useRef(null)

  const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.3], [1, 0.8])
  const y = useTransform(scrollYProgress, [0, 0.3], [0, -100])
  const transform = useTransform(() => `rotateX(${springX.get()}deg) rotateY(${springY.get()}deg)`)
  const mxPercent = useTransform(mouseX, (value) => `${value}%`)
  const myPercent = useTransform(mouseY, (value) => `${value}%`)

  const onMouseMove = (event) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) {
      return
    }
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    rotateX.set(((event.clientY - centerY) / centerY) * -15)
    rotateY.set(((event.clientX - centerX) / centerX) * 15)
    mouseX.set(((event.clientX - rect.left) / rect.width) * 100)
    mouseY.set(((event.clientY - rect.top) / rect.height) * 100)
  }

  const onMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    mouseX.set(50)
    mouseY.set(50)
  }

  return (
    <motion.section
      style={{
        opacity: forceOpacity ?? opacity,
        scale: forceScale ?? scale,
        y: forceY ?? y,
        pointerEvents: active ? 'auto' : 'none',
      }}
      className="grid-lines fixed inset-0 z-30 flex items-center justify-center px-4"
      aria-hidden={!active}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#1e1e1e_0%,#121212_70%)]" />
      <div
        ref={stageRef}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        className="relative"
        style={{ perspective: '1000px', width: 'min(560px, 86vw)', aspectRatio: '3 / 4.2', maxHeight: '84vh' }}
      >
        <motion.div
          style={{ transformStyle: 'preserve-3d', transform }}
          className="noise-overlay relative h-full w-full overflow-hidden rounded-[28px] shadow-hero"
        >
          <div className="absolute inset-0 bg-elevated" />
          <div className="foil-conic absolute inset-[-20%] opacity-[0.55]" />
          <div className="foil-sheen absolute inset-0" />
          <motion.div className="specular absolute inset-0" style={{ '--mx': mxPercent, '--my': myPercent }} />

          <div className="absolute inset-[6%] flex flex-col justify-between gap-4 rounded-[22px] border border-subtle/40 bg-abyss/55 p-5 backdrop-blur-sm sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-secondary sm:text-[11px]">
                <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span className="truncate">EXEC · EFF · TRACKER</span>
              </div>
              <div className="whitespace-nowrap font-mono text-[10px] tracking-widest text-secondary sm:text-[11px]">
                v04 · 2026
              </div>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-widest text-secondary sm:text-[11px]">Operator Console</div>
              <h1 className="font-switzer text-[clamp(30px,6.2vw,74px)] font-semibold leading-none tracking-tight text-white">
                A quieter
                <br />
                executive day.
              </h1>
              <p className="max-w-[34ch] text-[13px] leading-relaxed text-secondary sm:text-sm">
                One card, one day. Track the handful of things that move the week. Deep work, meeting load, energy,
                and the few decisions that matter.
              </p>
            </div>

            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-widest text-secondary">Enter console</div>
                <div className="flex items-center gap-2 text-white/70">
                  <motion.div
                    animate={{ y: [0, 6, 0] }}
                    transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
                    className="h-6 w-px bg-white/60"
                  />
                  <span className="font-mono text-xs tracking-widest">↓ SCROLL</span>
                </div>
              </div>
              <motion.button
                onClick={onEnter}
                {...motionPress}
                className="flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-4 text-sm text-white sm:px-5"
              >
                Next <span className="font-mono">→</span>
              </motion.button>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-white/5" />
        </motion.div>

        <div
          className="absolute left-1/2 top-[102%] h-10 w-[85%] -translate-x-1/2 blur-2xl opacity-70"
          style={{ background: 'radial-gradient(ellipse, rgba(208,110,92,0.35), transparent 60%)' }}
        />
      </div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 text-center font-mono text-[9px] uppercase tracking-widest text-secondary sm:bottom-8 sm:text-[10px]">
        move cursor to tilt · scroll or tap next to enter
      </div>
    </motion.section>
  )
}
