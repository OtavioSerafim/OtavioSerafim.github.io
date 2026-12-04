import { stagger, type Variants } from 'motion/react'

// Entrada em cascata do original: fade + 16px para cima, 0,6s, 0,1s entre blocos.
// O bloco aparece quando entra na tela (whileInView). Os blocos acima da dobra
// já estão visíveis no carregamento, então a cascata inicial se mantém.
const STEP = 0.1

const blockVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (order: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
      delay: order * STEP,
      delayChildren: stagger(0.06, { startDelay: order * STEP + 0.15 }),
    },
  }),
}

/** Props de motion para um bloco da landing (header, seção ou footer). */
export function reveal(order: number) {
  return {
    variants: blockVariants,
    custom: order,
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
