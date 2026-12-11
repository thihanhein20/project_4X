'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the code stays visible for manual copying.
    }
  }

  return (
    <Button variant="secondary" onClick={copy}>
      {copied ? 'Copied' : 'Copy code'}
    </Button>
  );
}
