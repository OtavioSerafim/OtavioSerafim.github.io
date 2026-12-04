export type ThemeName = 'landing' | 'cyberpunk'

// Sem diferenciar maiúsculas, como o React Router (/RPG também abre o RPG).
const RPG_PATH = /^\/rpg\/?$/i

export function themeForPath(pathname: string): ThemeName {
  return RPG_PATH.test(pathname) ? 'cyberpunk' : 'landing'
}
