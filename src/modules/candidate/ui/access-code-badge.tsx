export function AccessCodeBadge({ code }: { code: string }) {
  return (
    <span className="hidden items-center gap-2 text-sm sm:flex">
      <span className="text-muted-foreground">Your code</span>
      <span className="bg-muted rounded px-2 py-0.5 font-mono font-semibold tracking-wider">
        {code}
      </span>
    </span>
  );
}
