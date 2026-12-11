import { createApp } from 'vue';
import { createPinia } from 'pinia';

// Local SUIT Variable and JetBrains Mono are bundled for offline use.
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './assets/admin.css';
import './assets/console.css';

// v1.7.8: 앱을 그리기 전에 테마를 붙인다 — 마운트 후에 붙이면 밝은 화면이 한 번 번쩍인다
import { PREF_KEYS, readPref } from './utils/prefs';
document.documentElement.setAttribute(
  'data-bs-theme', readPref(PREF_KEYS.theme, 'light') === 'dark' ? 'dark' : 'light');
document.documentElement.setAttribute(
  'data-density', readPref(PREF_KEYS.density, 'comfortable'));

import App from './App.vue';
import router from './router';
import { useAuthStore } from './stores/auth';
import { installLeaveHint } from './utils/leaveHint';   // ★ v1.18.0

const app = createApp(App);
app.use(createPinia());

// 부팅 시 silent refresh — 쿠키만 있으면 자동 로그인
const auth = useAuthStore();
auth.silentRefresh().finally(async () => {
  // Resolve cookie authentication before the router's first requiresAuth guard.
  app.use(router);
  await router.isReady();
  app.mount('#app');
});

/* ★ v1.18.0 — 화면을 떠날 때 서버에 힌트를 보낸다 (신뢰하지 않고 참고만 쓰인다) */
installLeaveHint();
