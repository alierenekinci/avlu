'use client'
import { createContext, useContext, useEffect } from 'react'

/** AppShell ile SidePanel arasındaki bağ: panel açılınca menü simge şeridine iner, asıl içeriğe yer kalır. */
export const ShellContext = createContext<{ setPanel: (open: boolean) => void } | null>(null)

export function useShellPanel(open: boolean) {
  const shell = useContext(ShellContext)
  useEffect(() => {
    if (!shell || !open) return
    shell.setPanel(true)
    return () => shell.setPanel(false)
  }, [shell, open])
  return shell !== null
}
