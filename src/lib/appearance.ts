'use client'
import { useCallback, useEffect } from 'react'
import { useStored } from './stored.ts'
import { useMedia } from './use-media.ts'

const KEY = 'avlu:appearance'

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

/**
 * Tercihleri sayfa çizilmeden uygular; yoksa koyu temada sayfa bir an beyaz görünür.
 * <head> içine konur. Next.js: `<script dangerouslySetInnerHTML={{ __html: appearanceScript }} />`
 */
export const appearanceScript = `(function(){try{var a=JSON.parse(localStorage.getItem('${KEY}'))||{},d=document.documentElement;d.classList.toggle('dark',a.theme==='dark'||(a.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches));if(a.accent)d.dataset.accent=a.accent;if(a.textSize&&a.textSize!=='normal')d.dataset.textSize=a.textSize;if(a.motion==='reduce')d.dataset.motion='reduce'}catch(e){}})()`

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
