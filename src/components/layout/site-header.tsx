import Link from 'next/link';
import type { ReactNode } from 'react';

export function Logo() {
  return (
    <Link href="/" className="flex items-baseline gap-2 font-semibold tracking-tight">
      <span className="bg-primary text-primary-foreground rounded px-1.5 py-0.5 text-sm">IX</span>
      <span>Project IX</span>
    </Link>
  );
}

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-border border-b bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Logo />
        <div className="flex items-center gap-3">{children}</div>
      </div>
    </header>
  );
}
