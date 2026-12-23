import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'gold' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg'

interface GameButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-[var(--brand-green)] text-white border-[color-mix(in_srgb,var(--brand-green)_75%,black)]',
  secondary:
    'bg-[var(--brand-blue)] text-white border-[color-mix(in_srgb,var(--brand-blue)_75%,black)]',
  gold: 'bg-[var(--brand-amber)] text-[#374151] border-[color-mix(in_srgb,var(--brand-amber)_75%,black)]',
  danger: 'bg-[var(--brand-red)] text-white border-[color-mix(in_srgb,var(--brand-red)_75%,black)]',
  outline: 'bg-card text-[var(--brand-blue)] border-border hover:bg-muted/50',
}

const sizeStyles: Record<Size, string> = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-6 py-3 text-base rounded-xl',
  lg: 'px-8 py-4 text-lg rounded-2xl',
}

export const GameButton = forwardRef<HTMLButtonElement, GameButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    const isOutline = variant === 'outline'
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          'font-bold transition-all duration-100 select-none',
          variantStyles[variant],
          isOutline
            ? 'border-2 border-b-4 active:translate-y-0.5 active:border-b-2'
            : 'border-b-4 hover:brightness-105 active:translate-y-1 active:border-b-0',
          sizeStyles[size],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    )
  },
)
GameButton.displayName = 'GameButton'
