import type { InputHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export function Input({
  className,
  type = 'text',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        'border-border placeholder:text-muted-foreground focus-visible:outline-primary h-10 w-full rounded-md border bg-white px-3 text-sm focus-visible:outline-2 disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}
