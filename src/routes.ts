export type ThemeName = 'landing' | 'cyberpunk'

const RPG_PATH = /^\/rpg\/?$/

export function themeForPath(pathname: string): ThemeName {
  return RPG_PATH.test(pathname) ? 'cyberpunk' : 'landing'
}
