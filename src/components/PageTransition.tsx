import { motion, useReducedMotion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'
import type { ThemeName } from '../routes'
import { useTheme } from '../theme/useTheme'

type Variant = 'fade' | 'glitch'

const variants: Record<Variant, Variants> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } },
    exit: { opacity: 0, transition: { duration: 0.25, ease: 'easeIn' } },
  },
  glitch: {
    initial: { opacity: 0, x: 0, skewX: 0 },
    animate: {
      opacity: [0, 1, 0.3, 1, 0.6, 1],
      x: [0, -12, 8, -4, 2, 0],
      skewX: [0, 8, -6, 3, 0, 0],
      transition: { duration: 0.5, ease: 'linear' },
    },
    exit: {
      opacity: [1, 0.4, 1, 0],
      x: [0, 10, -6, 0],
      transition: { duration: 0.3, ease: 'linear' },
    },
  },
}

export function PageTransition({
  theme,
  variant = 'fade',
  children,
}: {
  theme: ThemeName
  variant?: Variant
  children: ReactNode
}) {
  useTheme(theme)
  // reducedMotion="user" só desliga transform/layout; a opacidade do glitch
  // continuaria piscando. Com reduced motion, todo variant vira o fade simples.
  const reduceMotion = useReducedMotion()
  const active = reduceMotion ? variants.fade : variants[variant]
  // data-reveal: o HTML pré-renderizado começa com opacity:0 (estado initial).
  // A regra <noscript> do index.html mostra esse wrapper quando não há JavaScript.
  return (
    <motion.div data-reveal="" variants={active} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  )
}
