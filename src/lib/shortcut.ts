'use client'
import { useEffect, useRef } from 'react'

const typing = 'input:not([type=checkbox], [type=radio], [type=range], [type=button]), textarea, select, [contenteditable=""], [contenteditable=true]'

/**
 * Klavye kısayolu: `useShortcut('mod+b', daralt)`. `mod` Mac'te ⌘, diğerlerinde Ctrl.
 * Yazı alanındayken ve açık pencerenin içindeyken çalışmaz. Aynı işi yapan görünür bir düğme de olmalı.
 */
export function useShortcut(keys: string, handler: () => void, { disabled = false }: { disabled?: boolean } = {}) {
  const callback = useRef(handler)
  useEffect(() => { callback.current = handler })
  useEffect(() => {
    if (disabled) return
    const parts = keys.toLowerCase().split('+')
    const key = parts.at(-1)
    const wants = (name: string) => parts.includes(name)
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.repeat || e.key.toLowerCase() !== key) return
      if ((e.ctrlKey || e.metaKey) !== wants('mod') || e.altKey !== wants('alt') || (wants('shift') && !e.shiftKey)) return
      const target = e.target instanceof Element ? e.target : null
      if (target?.closest(`${typing}, [role=dialog], [role=alertdialog]`)) return
      e.preventDefault()
      callback.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [keys, disabled])
}
