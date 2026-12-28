'use client'
import { useCallback, useEffect } from 'react'
import { APPEARANCE_KEY as KEY } from './appearance-script.ts'
import { useStored } from './stored.ts'
import { useMedia } from './use-media.ts'

export interface Appearance {
  /** `system`: cihazın ayarını izler, cihaz geceye geçince sayfa da geçer */
  theme: 'system' | 'light' | 'dark'
  /** Hazır vurgu rengi: blue, plum, olive, rust, graphite. Boşsa projenin rengi */
  accent: string
  textSize: 'small' | 'normal' | 'large'
  /** `reduce`: cihaz ayarı açık olmasa da hareketi azaltır */
  motion: 'system' | 'reduce'
}

const initial: Appearance = { theme: 'system', accent: '', textSize: 'normal', motion: 'system' }

const mark = (name: string, value: string | undefined) => {
  const { dataset } = document.documentElement
  if (value) dataset[name] = value
  else delete dataset[name]
}

/** Tema, vurgu rengi, yazı boyutu ve hareket tercihi. Kaydeder, <html> üzerine yazar, diğer sekmeleri de günceller. */
export function useAppearance() {
  const [stored, store, ready] = useStored<Partial<Appearance>>(KEY, {})
  const appearance: Appearance = { ...initial, ...stored }
  const { theme, accent, textSize, motion } = appearance
  const system = useMedia('(prefers-color-scheme: dark)') ? 'dark' : 'light'
  const resolvedTheme = theme === 'system' ? system : theme
  useEffect(() => {
    if (!ready) return
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
    mark('accent', accent)
    mark('textSize', textSize === 'normal' ? undefined : textSize)
    mark('motion', motion === 'reduce' ? motion : undefined)
  }, [ready, resolvedTheme, accent, textSize, motion])
  const setAppearance = useCallback((next: Partial<Appearance>) => {
    if (!prefersReducedMotion()) {
      mark('themeFade', 'on')
      setTimeout(() => mark('themeFade', undefined), 260)
    }
    store({ ...stored, ...next })
  }, [store, stored])
  return { ...appearance, resolvedTheme, setAppearance }
}

/** Hareket azaltılmış mı: cihaz ayarı ya da kullanıcının uygulamadaki tercihi. JavaScript ile kaydırırken bak. */
export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce'
