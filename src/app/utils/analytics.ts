declare global {
  interface Window { gtag?: (...args: unknown[]) => void }
}
export function track(name: string, params: Record<string, unknown> = {}) {
  try {
    window.gtag?.('event', name, params);
  } catch {
    // analytics must never break the game
  }
}
