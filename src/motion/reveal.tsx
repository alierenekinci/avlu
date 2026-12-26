import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'

/**
 * Görünür alana girerken belirir. Sayfada en çok iki üç yerde kullan: her bölüme konursa anlamını yitirir.
 * JavaScript istemez; desteklemeyen tarayıcıda içerik doğrudan görünür.
 */
export function Reveal({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('avlu-reveal', className)} {...props} />
}
