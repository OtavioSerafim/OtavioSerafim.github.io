import { stagger, type Variants } from 'motion/react'
import { useCallback, useEffect, useRef } from 'react'

// Entrada em cascata do original: fade + 16px para cima, 0,6s, 0,1s entre blocos.
// A cascata vale só para a entrada inicial (blocos visíveis logo ao abrir a página).
// Um bloco revelado depois, ao rolar, entra sem o atraso do seu índice.
const STEP = 0.1
const CHILDREN_OFFSET = 0.15
/** Blocos que entram na tela até este tempo após a montagem contam como entrada inicial. */
const ENTRANCE_WINDOW_MS = 500

/** Devolve o atraso do bloco no momento em que a animação começa. */
type DelayFor = () => number

const blockVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (delayFor: DelayFor) => {
    const delay = delayFor()
    return {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
        delay,
        delayChildren: stagger(0.06, { startDelay: delay + CHILDREN_OFFSET }),
      },
    }
  },
}

/**
 * Props de motion para um bloco da landing (header, seção ou footer).
 * O relógio só é lido no cliente (efeito e início da animação), então o
 * hook é seguro na pré-renderização.
 */
export function useReveal(order: number) {
  const mountedAt = useRef<number | null>(null)
  useEffect(() => {
    mountedAt.current = performance.now()
  }, [])
  // Sem mountedAt, a animação começou antes do efeito rodar: ainda é a entrada inicial.
  const delayFor = useCallback<DelayFor>(() => {
    const start = mountedAt.current
    const isEntrance = start === null || performance.now() - start < ENTRANCE_WINDOW_MS
    return isEntrance ? order * STEP : 0
  }, [order])
  return {
    variants: blockVariants,
    custom: delayFor,
    initial: 'hidden',
    whileInView: 'visible',
    viewport: { once: true, amount: 0.15 },
  } as const
}

/** Filho em cascata com deslocamento (o hover fica num elemento interno). */
export const riseItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

/** Filho em cascata só com opacidade, para não brigar com o transform do hover em CSS. */
export const fadeItem: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } },
}
