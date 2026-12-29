/** Set once when the startup splash finishes; consumed by the welcome screen. */
let pendingWelcomeReveal = false;

export function markWelcomeRevealPending() {
  pendingWelcomeReveal = true;
}

export function consumeWelcomeReveal() {
  const value = pendingWelcomeReveal;
  pendingWelcomeReveal = false;
  return value;
}
