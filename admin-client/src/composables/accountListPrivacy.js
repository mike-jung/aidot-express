// Only a display safeguard. Keep the original account object for authorized edits.
export function maskAccount(value, email = false) {
  if (value == null || !String(value).trim()) return '—';
  const local = String(value).trim().split('@')[0];
  // Do not disclose a short identifier or a domain. Use fixed-width masks.
  const letters = Array.from(local);
  const head = letters.length >= 3 && /^[\p{L}\p{N}]$/u.test(letters[0]) ? letters[0] : '';
  return head + '•••' + (email ? '@•••' : '');
}

export const revealSeconds = 15;

// Bound a reveal to the selected row object. A refreshed page can reuse the same ID.
export function createAccountReveal(update, clock = globalThis) {
  let timer, active = null;
  function hide() {
    clock.clearTimeout(timer);
    timer = undefined;
    active = null;
    update(null);
  }
  function toggle(row) {
    const previous = active;
    hide();
    if (!row || previous === row) return;
    active = row;
    update(row);
    timer = clock.setTimeout(hide, revealSeconds * 1000);
  }
  return {hide, toggle};
}
