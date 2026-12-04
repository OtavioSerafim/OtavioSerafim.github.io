import { AnimatePresence, MotionConfig } from 'motion/react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { Home } from './pages/Home/Home'
import { Rpg } from './pages/Rpg/Rpg'

// Volta ao topo só quando a página antiga termina de sair (mode="wait").
// Rolar na troca do pathname faria a página antiga pular no início da saída.
// Roda num callback, nunca no render: a pré-renderização não tem window.
function scrollToTop() {
  window.scrollTo(0, 0)
}

export function App() {
  const location = useLocation()
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/rpg" element={<Rpg />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </MotionConfig>
  )
}
