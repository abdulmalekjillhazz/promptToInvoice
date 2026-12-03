// Next.js's router has no equivalent of react-router's `navigate(to, { state })`.
// Pages that used to hand off an in-memory object (e.g. an unsaved invoice draft)
// via router state now stash it here, keyed by the id used in the destination URL,
// and the destination page reads it once (falling back to a server fetch otherwise).
const PREFIX = "navstate:";
const pendingCleanupTimers = new Map();

export function setNavState(id, data) {
  if (!id) return;
  const key = `${PREFIX}${id}`;
  const existingTimer = pendingCleanupTimers.get(key);
  if (existingTimer) {
    clearTimeout(existingTimer);
    pendingCleanupTimers.delete(key);
  }
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* ignore storage errors */
  }
}

export function getNavState(id) {
  if (!id) return null;
  const key = `${PREFIX}${id}`;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    // Defer removal briefly so React StrictMode's double-render/double-effect in dev
    // still receives the handoff state on the second pass.
    if (!pendingCleanupTimers.has(key)) {
      const timer = setTimeout(() => {
        pendingCleanupTimers.delete(key);
        try {
          sessionStorage.removeItem(key);
        } catch {
          /* ignore storage errors */
        }
      }, 1000);
      pendingCleanupTimers.set(key, timer);
    }
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
