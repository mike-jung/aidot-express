<script setup>
/**
 * Home — {{ t('home.title') }}.
 *
 * 좌측 사이드바의 메뉴 구성(Monitoring / Channel / Test / Management)과 동일한 순서로
 * 네비게이션 카드를 배치. 각 그룹을 섹션으로 나누어 보여준다.
 */
import { RouterLink } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import ConsoleGlyph from '../components/ConsoleGlyph.vue';
import { computed } from 'vue';
// ★ v1.10.6 — 다국어
import { useI18n } from '../composables/useI18n';
import { useUiFlagsStore } from '../stores/uiFlags'; // ★ v1.25.0

const { t } = useI18n();
const flags = useUiFlagsStore();
const auth = useAuthStore();

/* ★ v1.10.6 — computed 로 감싼다. 그냥 배열이면 t() 가 한 번만 평가되어
   언어를 바꿔도 문구가 그대로 남는다. */
const sections = computed(() => [
  {
    group: 'Monitoring',
    icon: 'bi-activity',
    desc: t('home.gMonitor'),
    items: [
      {
        path: '/dashboard',
        icon: 'bi-speedometer2',
        title: t('home.dashboard'),
        desc: t('home.dashboardDesc'),
      },
      {
        path: '/monitoring',
        icon: 'bi-activity',
        title: t('home.monitoring'),
        desc: t('home.monitoringDesc'),
      },
    ],
  },
  {
    group: 'Channel',
    icon: 'bi-diagram-3',
    desc: t('home.gDev'),
    items: [
      {
        path: '/controllers',
        icon: 'bi-diagram-3',
        title: t('home.controllers'),
        desc: t('home.controllersDesc'),
      },
      { path: '/services', icon: 'bi-gear', title: t('home.services'), desc: t('home.servicesDesc') },
      { path: '/sqls', icon: 'bi-database', title: 'SQL', desc: t('home.sqlDesc') },
    ],
  },
  {
    group: 'Test',
    icon: 'bi-send',
    desc: t('home.gTest'),
    items: [
      { path: '/api-tester', icon: 'bi-send', title: t('home.apiTest'), desc: t('home.apiTestDesc') },
      {
        path: '/scenarios',
        icon: 'bi-collection-play',
        title: t('home.scenarioTest'),
        desc: t('home.scenarioTestDesc'),
      },
    ],
  },
  {
    group: 'Management',
    icon: 'bi-sliders',
    desc: t('home.grpManageDesc'),
    items: [
      {
        path: '/access-stats',
        icon: 'bi-graph-up-arrow',
        title: t('menu.accessStats'),
        desc: t('home.accessStatsDesc'),
      },
      { path: '/openapi', icon: 'bi-file-code', title: t('menu.openapi'), desc: t('home.openapiDesc') },
      /* ★ v1.25.0 — 엔터프라이즈 카드는 서버가 켜 줬을 때만 (사이드바와 같은 기준) */
      ...(flags.enterpriseActive && flags.backupEnabled && auth.user?.role === 'admin'
        ? [{ path: '/backup', icon: 'bi-archive', title: t('menu.backup'), desc: t('home.backupDesc') }]
        : []),
    ],
  },
]);
</script>

<template>
  <div class="home-page">
    <header v-if="flags.aiAssistantEnabled" class="welcome">
      <div>
        <h1>{{ t('home.ask') }}</h1>
        <p>{{ t('home.aiDesc') }}</p>
        <RouterLink class="start-link" to="/ai-studio?example=books">
          {{ t('home.try') }} <i class="bi bi-arrow-up-right"></i>
        </RouterLink>
      </div>
      <img src="../assets/conversation.png" alt="" />
    </header>
    <h2 class="quick-title">{{ t('home.quick') }}</h2>
    <div class="directories">
      <section v-for="sec in sections" :key="sec.group" :class="'directory group-' + sec.group">
        <h3>{{ t('home.groups.' + sec.group) }}</h3>
        <RouterLink v-for="it in sec.items" :key="it.path" :to="it.path" class="nav-card">
          <span class="tile-icon"><ConsoleGlyph :name="it.path.slice(1)" /></span>
          <span class="item-text"
            ><strong>{{ it.title }}</strong
            ><small>{{ it.desc }}</small></span
          >
          <i class="bi bi-chevron-right" aria-hidden="true"></i>
        </RouterLink>
      </section>
    </div>
  </div>
</template>
<style scoped>
.home-page {
  max-width: 1380px;
  margin: auto;
  padding-bottom: 18px;
}
.quick-title,
.welcome h1 {
  color: var(--ax-text);
  font-size: clamp(1.35rem, 2vw, 1.8rem);
  font-weight: 740;
  letter-spacing: -0.04em;
  margin: 6px 0 20px;
}
.welcome {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 22px;
  background: #dfedff;
  overflow: hidden;
  margin: 0 0 28px;
}
.welcome > div {
  padding: clamp(19px, 2.5vw, 36px);
  min-width: 57%;
  position: relative;
  z-index: 1;
}
.welcome h1 {
  color: #102f62;
  margin: 0 0 8px;
  word-break: keep-all;
}
.welcome p {
  color: #37577b;
  margin: 0 0 20px;
  word-break: keep-all;
}
.start-link {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  border-radius: 12px;
  background: #234ed3;
  color: white;
  padding: 12px 17px;
  text-decoration: none;
  font-weight: 620;
  font-size: 0.91rem;
}
.start-link:hover {
  background: #143cb8;
}
.welcome img {
  min-width: 0;
  width: 36%;
  max-height: 228px;
  object-fit: cover;
  mask-image: linear-gradient(90deg, transparent, black 22%);
}
.directories {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}
.directory {
  padding: 20px 22px 6px;
  border: 1px solid var(--ax-border);
  background: var(--ax-surface);
  border-radius: 18px;
  --tone: #2861da;
  box-shadow: 0 2px 6px #17294804;
}
.directory h3 {
  font-size: 1.08rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0 0 5px;
  color: var(--ax-text);
}
.group-Channel {
  --tone: #6946ce;
}
.group-Test {
  --tone: #ac5415;
}
.group-Management {
  --tone: #167970;
}
.nav-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 16px 4px;
  min-height: 80px;
  text-decoration: none;
  color: var(--ax-text);
  transition: color 0.15s;
}
.nav-card + .nav-card {
  border-top: 1px solid var(--ax-grid-line);
}
.nav-card:hover,
.nav-card:focus-visible {
  color: var(--bs-link-color);
}
.tile-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  color: var(--tone);
  background: color-mix(in srgb, var(--tone) 9%, var(--ax-surface));
}
.tile-icon .console-glyph {
  width: 23px;
  height: 23px;
}
.item-text {
  flex: 1;
  min-width: 0;
}
.item-text strong {
  display: block;
  font-size: 1rem;
  font-weight: 640;
}
.item-text small {
  display: block;
  color: var(--ax-text-muted);
  line-height: 1.45;
  font-size: 0.85rem;
  margin-top: 3px;
  word-break: keep-all;
}
.nav-card i {
  color: var(--ax-text-muted);
  font-size: 0.8rem;
}
:global([data-bs-theme='dark']) .tile-icon {
  color: color-mix(in srgb, var(--tone), white 55%);
}
@media (max-width: 740px) {
  .directories {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .directory {
    padding: 18px 16px 3px;
  }
  .welcome img {
    display: none;
  }
  .quick-title {
    font-size: 1.25rem;
  }
  .nav-card {
    padding: 13px 0;
    gap: 12px;
  }
}
</style>
