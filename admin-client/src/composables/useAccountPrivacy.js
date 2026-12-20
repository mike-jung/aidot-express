import { onBeforeUnmount, onDeactivated, onMounted, shallowRef } from 'vue';
import { createAccountReveal, maskAccount, revealSeconds } from './accountListPrivacy.js';

export function useAccountPrivacy(locale) {
  const visible = shallowRef(null);
  const { hide, toggle } = createAccountReveal(row => { visible.value = row; });
  const shown = row => Boolean(row) && row === visible.value;
  const text = (row, key) => shown(row) ? (row[key] || '—') : maskAccount(row[key], key === 'email');
  const label = row => locale.value === 'en'
    ? (shown(row) ? 'Hide details' : `Show for ${revealSeconds}s`)
    : (shown(row) ? '다시 가리기' : `${revealSeconds}초 보기`);
  const accessibilityLabel = row => (locale.value === 'en' ? 'Account ' : '계정 ') + row.id + ' · ' + label(row);
  const events = ['blur', 'pagehide', 'beforeprint'];
  onMounted(() => {
    for (const event of events) window.addEventListener(event, hide);
    document.addEventListener('visibilitychange', hide);
  });
  onDeactivated(hide);
  onBeforeUnmount(() => {
    hide();
    for (const event of events) window.removeEventListener(event, hide);
    document.removeEventListener('visibilitychange', hide);
  });
  return { hide, toggle, shown, text, label, accessibilityLabel };
}
