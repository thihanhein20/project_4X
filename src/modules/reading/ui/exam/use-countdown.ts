'use client';

import { useEffect, useRef, useState } from 'react';

const TICK_MS = 250;

/**
 * Milliseconds left until the deadline, corrected for the difference between the server's
 * clock and the browser's. Calls `onExpire` once when the time runs out. Browser only.
 */
export function useCountdown(
  deadlineAt: string | null,
  serverNow: string,
  onExpire: () => void,
): number | null {
  const [clockOffset] = useState(() => Date.parse(serverNow) - Date.now());
  const deadline = deadlineAt === null ? null : Date.parse(deadlineAt);
  const remainingAt = (now: number) => (deadline === null ? null : deadline - (now + clockOffset));

  const [remaining, setRemaining] = useState<number | null>(() => remainingAt(Date.now()));
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (deadline === null) return;
    let expired = false;
    const id = setInterval(() => {
      const left = deadline - (Date.now() + clockOffset);
      setRemaining(left);
      if (left <= 0 && !expired) {
        expired = true;
        clearInterval(id);
        onExpireRef.current();
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [deadline, clockOffset]);

  return remaining;
}
