/** Sliding-window limiter, held in this process's memory. */
export function createRateLimiter(limit: number, windowMs: number) {
  let hits: ReadonlyMap<string, readonly number[]> = new Map();

  return (key: string, now: number = Date.now()): boolean => {
    const live = [...hits]
      .map(([k, times]) => [k, times.filter((t) => now - t < windowMs)] as const)
      .filter(([, times]) => times.length > 0);
    const current = new Map(live);
    const mine = current.get(key) ?? [];
    const allowed = mine.length < limit;
    hits = allowed ? new Map([...current, [key, [...mine, now]]]) : current;
    return allowed;
  };
}
