declare global {
  interface Window { gtag?: (...args: unknown[]) => void }
}

let deliveryNoted = false;

function collectCount() {
  return performance.getEntriesByType('resource')
    .filter(entry => entry.name.includes('/g/collect')).length;
}

function noteDelivery(blocked: boolean) {
  if (deliveryNoted) return;
  deliveryNoted = true;
  console.log(blocked ? 'GA: события не отправляются' : 'GA: события отправляются');
}

function watchDelivery(before: number) {
  const started = Date.now();
  const tick = () => {
    if (deliveryNoted) return;
    if (collectCount() > before) {
      noteDelivery(false);
      return;
    }
    if (Date.now() - started < 3000) {
      setTimeout(tick, 250);
      return;
    }
    noteDelivery(true);
  };
  setTimeout(tick, 250);
}

export function track(name: string, params: Record<string, unknown> = {}) {
  try {
    const before = deliveryNoted ? 0 : collectCount();
    window.gtag?.('event', name, params);
    if (!deliveryNoted) watchDelivery(before);
  } catch {
    // analytics must never break the game
  }
}
