import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'gold';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-charcoal-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 disabled:pointer-events-none disabled:opacity-50",
          {
            'bg-charcoal-800 text-charcoal-50 hover:bg-charcoal-700': variant === 'default',
            'border border-charcoal-700 bg-transparent hover:bg-charcoal-800 text-charcoal-100': variant === 'outline',
            'hover:bg-charcoal-800 text-charcoal-100': variant === 'ghost',
            'bg-gold-500 text-charcoal-950 hover:bg-gold-400 font-semibold shadow-[0_0_15px_rgba(197,149,32,0.3)] hover:shadow-[0_0_20px_rgba(197,149,32,0.5)] transition-all duration-300': variant === 'gold',
            'h-10 px-4 py-2': size === 'default',
            'h-9 rounded-md px-3': size === 'sm',
            'h-11 rounded-md px-8 text-base': size === 'lg',
            'h-10 w-10': size === 'icon',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
