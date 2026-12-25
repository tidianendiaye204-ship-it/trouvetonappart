'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, Variants } from 'framer-motion'

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Apparition fluide au scroll (Fade + Slide subtil + Blur léger optionnel)
 */
export function FadeIn({
  children,
  delay = 0,
  duration = 0.65,
  y = 24,
  x = 0,
  className = '',
  once = true,
}: {
  children: ReactNode
  delay?: number
  duration?: number
  y?: number
  x?: number
  className?: string
  once?: boolean
}) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: '-60px' }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: (staggerDelay: number = 0.08) => ({
    opacity: 1,
    transition: {
      staggerChildren: staggerDelay,
      delayChildren: 0.05,
    },
  }),
}

const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: LUXURY_EASE,
    },
  },
}

/**
 * Conteneur qui fait apparaître ses enfants en cascade (stagger)
 */
export function StaggerGroup({
  children,
  stagger = 0.08,
  className = '',
  once = true,
}: {
  children: ReactNode
  stagger?: number
  className?: string
  once?: boolean
}) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      variants={staggerContainerVariants}
      custom={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: '-50px' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  )
}

/**
 * Flottement doux et continu pour les badges et cartes héro
 */
export function FloatingCard({
  children,
  amplitude = 8,
  duration = 5,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  amplitude?: number
  duration?: number
  delay?: number
  className?: string
}) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      animate={{ y: [0, -amplitude, 0] }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        repeatType: 'mirror',
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/**
 * Carte interactive avec élévation ressort (Spring) au survol et pression tactile
 */
export function InteractiveCard({
  children,
  className = '',
  lift = -6,
}: {
  children: ReactNode
  className?: string
  lift?: number
}) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      whileHover={{ y: lift, transition: { type: 'spring', stiffness: 360, damping: 24 } }}
      whileTap={{ scale: 0.985 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/**
 * Compteur numérique animé lorsqu'il entre dans l'écran
 */
export function AnimatedNumber({
  value,
  suffix = '',
  prefix = '',
  duration = 1200,
  className = '',
}: {
  value: number
  suffix?: string
  prefix?: string
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const isInView = useInView(ref, { once: true, margin: '-30px' })
  const prefersReduced = useReducedMotion()
  const [display, setDisplay] = useState(prefersReduced ? value : 0)

  useEffect(() => {
    if (!isInView) return
    if (prefersReduced || value === 0) {
      setDisplay(value)
      return
    }

    let startTime: number | null = null
    let frameId: number

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      // Ease out quart
      const eased = 1 - Math.pow(1 - progress, 4)
      setDisplay(Math.round(eased * value))
      if (progress < 1) {
        frameId = requestAnimationFrame(step)
      }
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [isInView, value, duration, prefersReduced])

  return (
    <span ref={ref} className={className}>
      {prefix}
      {new Intl.NumberFormat('fr-SN').format(display)}
      {suffix}
    </span>
  )
}
