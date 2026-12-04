import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import styles from './GhostTrigger.module.css'
import { matchesSecret } from './secret'

export function GhostTrigger() {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const close = () => {
    setOpen(false)
    setValue('')
  }

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
        setValue('')
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  return (
    <div className={styles.root} ref={rootRef}>
      <AnimatePresence>
        {open && (
          <motion.input
            key="box"
            ref={inputRef}
            className={styles.input}
            type="text"
            aria-label="Campo"
            autoComplete="off"
            autoFocus
            value={value}
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 160 }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2 }}
            onChange={(event) => {
              const next = event.target.value
              setValue(next)
              if (matchesSecret(next)) navigate('/rpg')
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') close()
            }}
          />
        )}
      </AnimatePresence>
      <button
        type="button"
        className={styles.button}
        aria-label="Abrir"
        onClick={() => (open ? close() : setOpen(true))}
      />
    </div>
  )
}
