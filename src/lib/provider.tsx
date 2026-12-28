'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createFormat, type AvluFormat } from './format.ts'
import { tr, type AvluLabels } from './labels.ts'
import { ToastRegion } from '../primitives/toast.tsx'

interface AvluContext {
  labels: AvluLabels
  locale: string
  format: AvluFormat
  announce: (text: string) => void
}

const Context = createContext<AvluContext>({ labels: tr, locale: 'tr-TR', format: createFormat(), announce: () => {} })

export const useLabels = () => useContext(Context).labels
export const useLocale = () => useContext(Context).locale
/** Para, sayı, yüzde ve tarih: bütün uygulamada tek yazım. Sunucu bileşeninde `createFormat()`. */
export const useFormat = () => useContext(Context).format

/**
 * Ekranda görülen ama odağı taşımayan sonucu ekran okuyucuya söyler: `announce('12 sonuç')`.
 * Bildirim, hata ve `role="status"` alanları kendisi söylenir; onlar için kullanma.
 */
export const useAnnounce = () => useContext(Context).announce

export type Density = 'comfortable' | 'compact'

/**
 * Yoğunluğu <html> üzerine yazar. Menü ve pencere gibi parçalar sayfanın sonuna çizildiği için
 * yalnız sarmalayıcıya yazmak yetmez.
 */
export function useDensity(density: Density | undefined) {
  useEffect(() => {
    if (!density) return
    const root = document.documentElement
    const previous = root.dataset.density
    root.dataset.density = density
    return () => {
      if (previous) root.dataset.density = previous
      else delete root.dataset.density
    }
  }, [density])
}

/** Uygulamanın kökünde bir kez. Metinleri, dili ve bildirim alanını sağlar. */
export function AvluProvider({ children, labels, locale = 'tr-TR', currency = 'TRY', density }: {
  children: ReactNode
  labels?: Partial<AvluLabels>
  locale?: string
  /** `useFormat().money` için para birimi */
  currency?: string
  density?: Density
}) {
  useDensity(density)
  const [spoken, setSpoken] = useState('')
  // Aynı metin yeniden söylensin diye sonuna görünmeyen boşluk eklenir.
  const announce = useCallback((text: string) => setSpoken((s) => (s === text ? `${text}\u00a0` : text)), [])
  const value = useMemo(() => ({ labels: { ...tr, ...labels }, locale, format: createFormat(locale, currency), announce }), [labels, locale, currency, announce])
  return (
    <Context value={value}>
      <ToastRegion>{children}</ToastRegion>
      <div className="sr-only" aria-live="polite">{spoken}</div>
    </Context>
  )
}
