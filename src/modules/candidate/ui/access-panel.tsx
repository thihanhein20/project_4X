'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { apiRequest, ApiError } from '@/lib/api-client';

import type { CandidateSessionResponse } from '../api-contract';

import { CopyCodeButton } from './copy-code-button';

/** Lets a visitor create an access code or return with an existing one. No account needed. */
export function AccessPanel() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <NewCodeCard />
      <ExistingCodeCard />
    </div>
  );
}

function NewCodeCard() {
  const router = useRouter();
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function createCode() {
    setPending(true);
    setError(null);
    try {
      const { accessCode } = await apiRequest<CandidateSessionResponse>('/api/candidates', {
        method: 'POST',
      });
      setCode(accessCode);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not create a code. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New here?</CardTitle>
        <CardDescription>
          Get a personal access code. It is the only thing you need to come back to your tests and
          results, so keep it somewhere safe.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {code ? (
          <div className="space-y-4">
            <div className="border-primary rounded-lg border-2 border-dashed bg-blue-50 p-4 text-center">
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Your access code
              </p>
              <p
                className="mt-1 font-mono text-2xl font-bold tracking-widest"
                data-testid="new-access-code"
              >
                {code}
              </p>
            </div>
            <p className="text-muted-foreground text-sm">
              Write this code down. There is no password reset: anyone with the code can see your
              results.
            </p>
            <div className="flex flex-wrap gap-2">
              <CopyCodeButton code={code} />
              <Button onClick={() => router.push('/dashboard')}>I have saved it — continue</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <Button size="lg" className="w-full" onClick={createCode} disabled={pending}>
              {pending ? 'Creating…' : 'Get my access code'}
            </Button>
            {error && (
              <p role="alert" className="text-danger text-sm">
                {error}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ExistingCodeCard() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await apiRequest<CandidateSessionResponse>('/api/session', {
        method: 'POST',
        body: { accessCode: value },
      });
      router.push('/dashboard');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not sign in. Please try again.');
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Have a code?</CardTitle>
        <CardDescription>Enter your access code to continue where you left off.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={signIn} className="space-y-3">
          <label htmlFor="access-code" className="sr-only">
            Access code
          </label>
          <Input
            id="access-code"
            name="accessCode"
            placeholder="XXXX-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="h-12 font-mono text-lg tracking-widest uppercase"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'access-code-error' : undefined}
          />
          <Button type="submit" size="lg" variant="secondary" className="w-full" disabled={pending}>
            {pending ? 'Checking…' : 'Continue'}
          </Button>
          {error && (
            <p id="access-code-error" role="alert" className="text-danger text-sm">
              {error}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
