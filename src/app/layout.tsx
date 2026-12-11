import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Project IX — IELTS Reading Practice', template: '%s · Project IX' },
  description:
    'Computer-based IELTS Academic Reading practice with timed tests, automatic marking and band estimates.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
