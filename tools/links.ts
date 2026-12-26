export type Verdict = 'alive' | 'dead' | 'unknown';

/** Only a clear answer condemns a link: a site that refuses robots, or that is down today, proves nothing. */
export function verdictOf(status: number | null): Verdict {
  if (status === 404 || status === 410) return 'dead';
  return status !== null && status < 400 ? 'alive' : 'unknown';
}

/** The status that the address ends with, or null when nothing answers. */
export async function statusOf(url: string): Promise<number | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    await response.body?.cancel();
    return response.status;
  } catch {
    return null;
  }
}
