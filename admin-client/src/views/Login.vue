<script setup>
import { reactive, ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import http from '../api/http';
import IdentityChallenge from '../components/IdentityChallenge.vue';

// ★ v1.10.0 — 다국어. 로그인 화면은 서버가 준 기본 언어로 그려진다.
import { useI18n, applyServerDefault } from '../composables/useI18n';
const fullEdition = typeof __AIDOT_EDITION__ !== 'undefined' && __AIDOT_EDITION__ === 'full';
const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const form = reactive({ username: '', password: '' });
const loading = ref(false);
const error = ref(null);
const showPw = ref(false);

/* 아이디 저장 — 브라우저에 **아이디만** 남긴다.
 *   · 비밀번호·토큰은 저장하지 않는다 (토큰은 메모리 + HttpOnly refresh 쿠키 방식 유지)
 *   · 공용 PC 에서 끄면 저장된 값도 함께 지운다 */
const REMEMBER_KEY = 'aidot.admin.rememberedId';
const rememberId = ref(false);

const { t, locale, locales, setLocale } = useI18n();

const dbHealth = ref({ ok: null });
const dbHealthLoading = ref(false);
const dbSetupLoading = ref(false);

async function onDbStatusClick() {
  if (dbSetupLoading.value) return;
  if (dbHealth.value.ok !== false) return checkHealth();
  if (!window.electronApp?.configureDatabase) {
    error.value = t('login.dbLocalSettings');
    return checkHealth();
  }
  dbSetupLoading.value = true;
  try {
    await window.electronApp.configureDatabase();
    await checkHealth();
  } catch (e) {
    error.value = e.message || t('login.dbLocalSettings');
  } finally {
    dbSetupLoading.value = false;
  }
}

async function checkHealth() {
  dbHealthLoading.value = true;
  try {
    const r = await http.get('/api/admin/system/health', { timeout: 3000 });
    const data = r.data?.data || r.data || {};
    data.fallbackActive = data.configuredType
      && data.adapter
      && data.configuredType.toLowerCase() !== data.adapter.toLowerCase();
    dbHealth.value = data;
    // 서버가 .env 로 정한 기본 언어 — 사용자가 이미 고른 값이 있으면 덮지 않는다
    if (data.locale) applyServerDefault(data.locale);
  } catch (e) {
    dbHealth.value = {
      ok: false,
      error: t('loginArt.errConnect', { detail: e.response?.status || e.message || e.code || t('loginArt.errUnknown') }),
    };
  } finally {
    dbHealthLoading.value = false;
  }
}

const dbCardTooltip = computed(() => {
  const h = dbHealth.value;
  const lines = [];
  if (h.configuredType) lines.push(`${t('loginArt.dbType')}: ${h.configuredType}`);
  if (h.adapter)        lines.push(`${t('loginArt.dbAdapter')}: ${h.adapter}`);
  if (h.host)           lines.push(`Host: ${h.host}${h.port ? ':' + h.port : ''}`);
  if (h.database || h.service) lines.push(`DB: ${h.database || h.service}`);
  if (h.fallbackActive) lines.push(t('loginArt.dbFallback'));
  if (h.error)          lines.push(`${t('loginArt.errLabel')}: ${h.error}`);
  return lines.join('\n');
});

onMounted(() => {
  checkHealth();
  if (route.query.reason === 'expired') error.value = t('login.sessionExpired');
  try {
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (saved) { form.username = saved; rememberId.value = true; }
  } catch { /* 사생활 보호 모드 등에서 localStorage 가 막힌 경우 무시 */ }
});

// 스위치를 끄는 순간 저장된 아이디도 지운다
watch(rememberId, (on) => {
  if (!on) { try { localStorage.removeItem(REMEMBER_KEY); } catch { /* noop */ } }
});

async function onSubmit() {
  loading.value = true;
  error.value = null;
  try {
    await auth.login(form);
    form.password='';
    if (!auth.isLoggedIn || auth.recoveryCodes.length) return;
    try {
      if (rememberId.value) localStorage.setItem(REMEMBER_KEY, form.username);
      else localStorage.removeItem(REMEMBER_KEY);
    } catch { /* noop */ }
    finishLogin();
  } catch (e) {
    const resp = e.response?.data;
    if (resp?.code === 'DB_CONNECTION_ERROR' || resp?.message?.startsWith('DB connection error')) {
      error.value = `${t('loginArt.dbFail')}: ${resp.message}`;
      checkHealth();
    } else {
      error.value = resp?.message || e.message || t('loginArt.loginFail');
    }
  } finally {
    loading.value = false;
  }
}
function finishLogin(){router.push(auth.user?.consoleMode==='operations'?'/security':route.query.redirect||'/');}
</script>

<script>
// 브랜드 마크 (구조화 계층 + 번개) — 좌측 브랜드 / 우측 카드 로고에 재사용.
const brandSvg = `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2563EB"/><stop offset="1" stop-color="#1D4ED8"/>
    </linearGradient>
    <linearGradient id="lg-bolt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE066"/><stop offset="1" stop-color="#F5A623"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#lg-bg)"/>
  <g>
    <rect x="13" y="15" width="38" height="7.5" rx="3.75" fill="#fff" opacity="0.95"/>
    <rect x="13" y="28.25" width="38" height="7.5" rx="3.75" fill="#fff" opacity="0.72"/>
    <rect x="13" y="41.5" width="38" height="7.5" rx="3.75" fill="#fff" opacity="0.5"/>
  </g>
  <path d="M38 9 L24 34 H33 L26 55 L46 27 H36 Z" fill="url(#lg-bolt)" stroke="#1D4ED8" stroke-width="1.4" stroke-linejoin="round"/>
</svg>`;
export default { data() { return { brandSvg }; } };
</script>

<template>
  <div class="login-page">

    <section class="login-visual">
      <div class="wordmark"><span v-html="brandSvg" aria-hidden="true"></span>Aidot Express</div>
      <div class="pitch">
        <h1>{{ t(fullEdition ? 'loginArt.aiHeadline' : 'loginArt.headlinePlain') }}</h1>
        <p>{{ t(fullEdition ? 'loginArt.aiIntro' : 'loginArt.introPlain') }}</p>
      </div>
      <img class="login-illustration" src="../assets/conversation.png" fetchpriority="high" alt="" />
    </section>

    <!-- =================== 우측 폼 =================== -->
    <div class="login-form-area">
      <div class="login-card">

        <!-- ★ v1.10.0 — 언어 선택. 로그인 전에도 바꿀 수 있어야 한다:
             영어로 뜬 화면에서 한국어 사용자가 로그인부터 헤매면 안 된다. -->
        <div class="lang-pick">
          <button v-for="l in locales" :key="l.code" type="button"
                  class="lang-btn" :class="{ on: locale === l.code }"
                  @click="setLocale(l.code)">{{ l.native }}</button>
        </div>
        <h2>{{ t('login.title') }}</h2>
        <p class="muted">{{ t('loginArt.signIn') }}</p>

        <div v-if="error" class="login-alert" role="alert">
          <i class="bi bi-exclamation-triangle-fill"></i> {{ error }}
        </div>

        <form v-if="!auth.pendingIdentity && !auth.recoveryCodes.length" @submit.prevent="onSubmit">
          <div class="form-field">
            <label class="field-label" for="login-id">{{ t('login.username') }}</label>
            <div class="input-wrap">
              <i class="bi bi-person input-icon"></i>
              <input id="login-id" v-model="form.username" type="text" autocomplete="username"
                     lang="en" inputmode="latin" style="ime-mode:disabled;"
                     required placeholder="admin" />
            </div>
          </div>
          <div class="form-field">
            <label class="field-label" for="login-password">{{ t('login.password') }}</label>
            <div class="input-wrap">
              <i class="bi bi-lock input-icon"></i>
              <input id="login-password" v-model="form.password" :type="showPw ? 'text' : 'password'"
                     autocomplete="current-password" lang="en" inputmode="latin"
                     style="ime-mode:disabled;" required placeholder="••••••••" />
              <button type="button" class="input-eye" @click="showPw = !showPw"
                      :aria-label="showPw ? t('login.hidePassword') : t('login.showPassword')">
                <i class="bi" :class="showPw ? 'bi-eye-slash' : 'bi-eye'"></i>
              </button>
            </div>
          </div>

          <!-- 아이디 저장 — 비밀번호는 저장하지 않는다 (아이디만 브라우저에 기억) -->
          <div class="remember-row">
            <div class="form-check form-switch mb-0">
              <input class="form-check-input" type="checkbox" id="rememberId" v-model="rememberId" />
              <label class="form-check-label" for="rememberId">{{ t('login.rememberId') }}</label>
            </div>
          </div>

          <button type="submit" class="btn-submit"
                  :disabled="loading || dbHealth.ok === false">
            <span v-if="loading" class="spinner-border spinner-border-sm"></span>
            <i v-else class="bi bi-box-arrow-in-right"></i>
            <span>{{ loading ? t('login.signingIn') : t('login.signIn') }}</span>
          </button>

        </form>
        <IdentityChallenge v-if="auth.pendingIdentity || auth.recoveryCodes.length" @complete="finishLogin" />
      </div>

      <!-- DB 상태 — 우하단 칩 -->
      <button type="button" class="db-health-chip"
           :disabled="dbHealthLoading || dbSetupLoading"
           :class="dbHealth.ok === true ? 'is-ok' : (dbHealth.ok === false ? 'is-fail' : 'is-unknown')"
           :title="dbCardTooltip"
           @click="onDbStatusClick">
        <i class="bi"
           :class="dbHealth.ok === true ? 'bi-database-check' :
                   dbHealth.ok === false ? 'bi-database-x' : 'bi-database'"></i>
        <span class="db-health-text">
          <template v-if="dbHealth.ok === true">{{ t('login.dbOk') }}</template>
          <template v-else-if="dbHealth.ok === false">{{ t('login.dbFail') }}</template>
          <template v-else>{{ t('login.dbChecking') }}</template>
        </span>
        <i v-if="dbHealthLoading || dbSetupLoading" class="bi bi-arrow-repeat spinning ms-1"></i>
        <i v-else-if="dbHealth.ok === false" class="bi bi-gear ms-1"></i>
      </button>

      <!-- 무엇을 고쳐야 하는지 화면에서 바로 알려 준다 (개발 모드에서만 hint 가 내려온다) -->
      <div v-if="dbHealth.ok === false && dbHealth.hint" class="db-health-hint">
        <i class="bi bi-lightbulb me-1"></i>{{ dbHealth.hint }}
      </div>
    </div>
  </div>
</template>

<style scoped src="../assets/login.css"></style>
