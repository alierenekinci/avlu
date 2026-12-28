import { cva } from 'class-variance-authority'

/** Sunucu bileşeninde de çağrılabilir: `<Link className={buttonVariants({ variant: 'outline' })}>` */
export const buttonVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-button font-medium whitespace-nowrap select-none',
    'transition-[background-color,border-color,color,scale] duration-base active:scale-[0.98]',
    'disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45',
    '[&_svg]:size-[1.15em] [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        solid: 'bg-accent text-accent-ink hover:bg-accent-hover',
        ink: 'bg-ink text-ground hover:bg-ink/85',
        soft: 'bg-ink/7 text-ink hover:bg-ink/12',
        outline: 'border border-line-strong text-ink hover:bg-sunken',
        plain: 'text-ink hover:bg-sunken',
        danger: 'bg-danger text-ground hover:bg-danger/88',
      },
      size: {
        md: 'h-control px-control-x text-body',
        sm: 'h-control-sm px-[calc(var(--avlu-control-x)*0.8)] text-small',
        icon: 'size-control p-0 text-body',
        'icon-sm': 'size-control-sm p-0 text-small',
      },
    },
    defaultVariants: { variant: 'solid', size: 'md' },
  },
)
