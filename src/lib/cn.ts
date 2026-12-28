import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/** tailwind-merge, avlu'nun kendi ölçeklerini tanır; yoksa `text-body` ile `text-ink` çakışmış sayılır. */
const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['caption', 'small', 'body', 'lead', 'title-3', 'title-2', 'title-1', 'display'],
      radius: ['button', 'button-inner', 'field', 'panel', 'popup', 'dialog', 'card'],
      shadow: ['float'],
      spacing: ['control', 'control-sm', 'control-x', 'panel', 'gutter', 'section', 'heading', 'columns'],
      container: ['page', 'wide', 'read'],
    },
    classGroups: {
      duration: [{ duration: ['fast', 'base', 'exit', 'move', 'enter', 'stage'] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs))
}
