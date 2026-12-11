'use client';

import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { Button, type ButtonProps } from '@/components/ui/button';
import { apiRequest, ApiError } from '@/lib/api-client';

import type { StartAttemptRequest, StartAttemptResponse } from '../api-contract';

interface StartAttemptButtonProps extends StartAttemptRequest {
  children: ReactNode;
  variant?: ButtonProps['variant'];
}

export function StartAttemptButton({ children, variant, ...request }: StartAttemptButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setPending(true);
    setError(null);
    try {
      const { attemptId } = await apiRequest<StartAttemptResponse>('/api/reading/attempts', {
        method: 'POST',
        body: request,
      });
      router.push(`/reading/attempts/${attemptId}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not start the test.');
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Button variant={variant} size="sm" onClick={start} disabled={pending}>
        {pending ? 'Starting…' : children}
      </Button>
      {error && (
        <p role="alert" className="text-danger text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
