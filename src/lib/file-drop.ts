'use client'
import { useRef, useState, type DragEvent } from 'react'

/** `accept` ile aynı kural: ".pdf,image/*" */
export const accepts = (file: File, accept?: string) =>
  !accept || accept.split(',').map((a) => a.trim().toLowerCase()).some((a) =>
    a.startsWith('.') ? file.name.toLowerCase().endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a)

/**
 * Bir alanı dosya bırakılabilir yapar: `const { over, dropProps } = useFileDrop(add)`. `over`, dosya üzerindeyken true.
 * Tek yol bu olmasın: dosya seçen görünür bir düğme de koy.
 */
export function useFileDrop(onFiles: (files: File[]) => void) {
  const [over, setOver] = useState(false)
  const depth = useRef(0) // iç öğeye geçerken dragleave gelir; derinlik sayılmazsa çerçeve titrer
  const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes('Files')
  return {
    over,
    dropProps: {
      onDragEnter: (e: DragEvent) => { if (hasFiles(e)) { e.preventDefault(); depth.current++; setOver(true) } },
      onDragOver: (e: DragEvent) => { if (hasFiles(e)) e.preventDefault() },
      onDragLeave: (e: DragEvent) => { if (hasFiles(e) && --depth.current <= 0) { depth.current = 0; setOver(false) } },
      onDrop: (e: DragEvent) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        depth.current = 0
        setOver(false)
        onFiles([...e.dataTransfer.files])
      },
    },
  }
}
