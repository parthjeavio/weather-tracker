const TIMEOUT_MS = 10_000

/** Fetches JSON from Open-Meteo. Rejects on HTTP errors, API errors and timeouts. */
export async function getJson(
  url: string,
  params: Record<string, string>,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { reason?: string } | null
    throw new Error(body?.reason ?? `Open-Meteo answered with HTTP ${response.status}`)
  }
  return response.json()
}
