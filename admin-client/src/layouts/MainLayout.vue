<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick, defineAsyncComponent } from 'vue';
// ★ v1.10.0 — 다국어 (메뉴 라벨)
import { useI18n } from '../composables/useI18n';
import { useFormat } from '../composables/useFormat';
import ConsoleGlyph from '../components/ConsoleGlyph.vue';
import { RouterLink, RouterView, useRouter, useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../stores/auth';
import { useUiFlagsStore } from '../stores/uiFlags';
// Phase 23: 전역 toast 알림
import ToastContainer from '../components/ToastContainer.vue';
// v1.7.5: 우측 상단 사용자 메뉴 → [설정]
import SettingsDialog from '../components/SettingsDialog.vue';
// v1.7.7: 전역 확인 대화상자 — useConfirm 을 쓰는 모든 화면이 이걸 통해 그려진다
import ConfirmDialog from '../components/ConfirmDialog.vue';
// v1.7.8: Ctrl/Cmd+K 빠른 이동
import CommandPalette from '../components/CommandPalette.vue';
import { PREF_KEYS, readPref, writePref } from '../utils/prefs';

// v1.7.5: [설정 → 화면] 에서 '사이드바 접힘 상태 기억' 을 켜면 새로고침해도 유지된다.
const { t, locale } = useI18n();
const tr = (ko,en)=>locale.value === 'ko' ? ko : en;

const fmt = useFormat();
const rememberSidebar = ref(readPref(PREF_KEYS.rememberSidebar, false));
const collapsed = ref(rememberSidebar.value ? readPref(PREF_KEYS.sidebarCollapsed, false) : false);
watch(collapsed, (v) => { if (rememberSidebar.value) writePref(PREF_KEYS.sidebarCollapsed, v); });
const auth = useAuthStore();
const enterpriseEdition=computed(()=>uiFlags.enterpriseActive);
const editionLabel=computed(()=>enterpriseEdition.value?'Enterprise':'Public');
const pwBannerDismissed = ref(false);   // 세션 내에서만 닫힘 (새로고침하면 다시 표시)

/* 서버 버전 — /health 는 인증이 필요 없고 build-info.json 의 값을 그대로 준다 */
const serverVersion = ref({ version: '…', channel: '', builtAt: null });
const versionTitle = computed(() => {
  const v = serverVersion.value;
  const when = v.builtAt ? fmt.dateTime(v.builtAt) : '개발 중 실행';
  /* ★ v1.32.0 — 라이선스도 함께 보여 준다.
     받아 쓰는 사람이 "이 소프트웨어를 어떤 조건으로 쓸 수 있는지" 를
     설치본 안에서 바로 확인할 수 있어야 한다. */
  return `aidot-express v${v.version} (${v.channel || 'dev'})\n빌드: ${when}`
    + '\n' + editionLabel.value + (enterpriseEdition.value ? '' : ' · Apache-2.0');
});
onMounted(async () => {
  try {
    const r = await fetch('/health').then((x) => x.json());
    serverVersion.value = { version: r.version || '?', channel: r.channel || '', builtAt: r.builtAt || null };
  } catch { serverVersion.value = { version: '?', channel: '', builtAt: null }; }
});
const { user } = storeToRefs(auth);
const uiFlags = useUiFlagsStore();
const AiSetup = defineAsyncComponent(() => import('../views/MciAiSetup.vue'));
const setupRef = ref(null);
let expiryCheck, periodicCheck;
const refreshEdition=()=>{ if (!document.hidden && auth.isLoggedIn) uiFlags.load(); };
watch(()=>uiFlags.flags?.licenseExpiresAt,(end)=>{
  clearTimeout(expiryCheck);
  const delay=Date.parse(end)-Date.now();
  if(delay>0 && delay<2147400000)expiryCheck=setTimeout(refreshEdition,delay+300);
},{immediate:true});
onMounted(()=>{
  document.addEventListener('visibilitychange',refreshEdition);
  periodicCheck=setInterval(refreshEdition,60000);
});
onBeforeUnmount(()=>{
  document.removeEventListener('visibilitychange',refreshEdition);
  clearTimeout(expiryCheck);clearInterval(periodicCheck);
});
watch(enterpriseEdition,full=>{
  if(!full && (/^mci-/.test(String(route.name))||['integration-assistant','ha','backup','secure-columns','remote-support','security-review'].includes(route.name))) router.replace({name:'home'});
});
const canSetupAi = computed(() => enterpriseEdition.value && uiFlags.aiSetupAvailable);

/* ★ v1.39.0 — 실행 방식 배지 */
const runMode = computed(() => uiFlags.flags?.runMode || null);
const runModeIcon = computed(() => ({
  installed: 'bi-box-seam',   /* 설치본 — 상자 */
  release:   'bi-rocket',     /* 배포 빌드 */
  dev:       'bi-code-slash', /* 개발 */
}[runMode.value?.id] || 'bi-question-circle'));
const router = useRouter();
const route = useRoute();

// 메뉴 전환 시 스크롤을 최상단으로 되돌린다.
//
// 이 앱의 레이아웃은 보통 `.content` (overflow-y: auto) 가 스크롤 컨테이너지만,
// 특정 페이지에서 전역 body 가 스크롤되거나 `.content` 가 아닌 다른 영역이
// 스크롤될 수 있다. 세 곳을 모두 리셋해 어떤 구조에서도 동작.
//
// nextTick 이후에 실행 — RouterView 가 새 컴포넌트를 mount 한 뒤여야
// 재계산된 scrollHeight 로 제대로 작동.
const contentRef = ref(null);
watch(() => route.fullPath, async () => {
  await nextTick();
  // 1) .content div (주 스크롤 컨테이너)
  if (contentRef.value) {
    contentRef.value.scrollTop = 0;
  }
  // 2) window / document (페이지가 viewport 전체로 스크롤되는 경우)
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  } catch { /* 브라우저 지원 안 됨 무시 */ }
});

/**
 * 사이드바 메뉴 구조.
 *   - 최상단 '홈' 은 그룹 없음
 *   - 이후 4개 그룹 (Monitoring / Channel / Test / Management)
 *   - 각 그룹 사이에 separator 렌더
 *   - item.requiresFlag 가 있으면 해당 플래그가 true 일 때만 표시
 */
/* ★ v1.10.0 — computed 로 감싼다.
   그냥 배열이면 t() 가 **한 번만** 평가되어, 언어를 바꿔도 메뉴가 그대로 남는다.
   Vue 의 반응성은 computed 를 통해야 locale ref 변경을 따라온다. */
const menuGroups = computed(() => ([
  { group: null, items: [
    { name: 'home', path: '/', label: t('menu.home'), icon: 'bi-house-door' },
  ]},
  { group: 'Monitoring', items: [
    { name: 'dashboard',  path: '/dashboard',  label: t('menu.dashboard'),    icon: 'bi-speedometer2' },
    { name: 'monitoring', path: '/monitoring', label: t('menu.monitoring'), icon: 'bi-activity' },
  ]},
  { group: 'Channel', items: [
    { name: 'ai-studio', path: '/ai-studio', label: tr('AI 작업실','AI Studio'), icon:'bi-stars', requiresFlag:'aiAssistantEnabled' },
    { name: 'controllers', path: '/controllers', label: t('menu.controller'), icon: 'bi-diagram-3' },
    { name: 'services',    path: '/services',    label: t('menu.service'),   icon: 'bi-gear' },
    { name: 'sqls',        path: '/sqls',        label: t('menu.sql'),     icon: 'bi-database' },
  ]},
  { group: 'MCI Channel', items: [
    { name:'integration-assistant', path:'/controllers/integration-assistant', label:tr('MCI 실습 도구','MCI lab'), icon:'bi-bezier2', requiresFlag:'mciLabEnabled', requiresRole:'admin' },
    { name: 'mci-controller-new', path: '/controllers/mci/new', label: t('menu.mciController'), icon: 'bi-plug-fill',
      requiresFlag: 'mciGeneratorEnabled' },
    { name: 'mci-templates', path: '/controllers/mci/templates', label: t('menu.mciTemplate'), icon: 'bi-file-earmark-code',
      requiresFlag: 'mciGeneratorEnabled' },
    { name: 'mci-abbreviations', path: '/controllers/mci/abbreviations', label: t('menu.mciAbbrev'), icon: 'bi-journal-bookmark',
      requiresFlag: 'mciGeneratorEnabled' },
  ]},
  { group: 'Screen', items: [
    { name: 'screen-projects', path: '/screen-designer', label: t('menu.screenDesigner'), icon: 'bi-easel2' },
  ]},
  { group: 'Test', items: [
    { name: 'api-tester', path: '/api-tester', label: t('menu.apiTest'),    icon: 'bi-send' },
    { name: 'scenarios',  path: '/scenarios',  label: t('menu.scenarioTest'), icon: 'bi-collection-play' },
  ]},
  { group: 'Management', items: [
    {
      name:'product-license', path:'#license', label:t('productPermit.title'), icon:'bi-key', requiresRole:'admin', modal:true,
    },
    ...(enterpriseEdition.value ? [{
      name: 'security-review', path: '/security-review', label: t('menu.securityReview'),
      icon: 'bi-clipboard-check', requiresRole: 'admin',
    }, {
      name: 'remote-support', path: '/remote-support', label: t('menu.remoteSupport'),
      icon: 'bi-display', requiresFlag: 'remoteSupportEnabled', requiresRole: 'admin',
    }] : []),
    { name: 'access-stats', path: '/access-stats', label: t('menu.accessStats'),   icon: 'bi-graph-up-arrow' },
    { name: 'logFiles',     path: '/log-files',    label: t('menu.logFiles'),        icon: 'bi-journal-text' },
    { name: 'logs',         path: '/logs',         label: t('menu.logs'),   icon: 'bi-journal-text', requiresRole: 'admin' },
    { name: 'trace',        path: '/trace',        label: t('menu.trace'),   icon: 'bi-crosshair', requiresRole: 'admin' },
    { name: 'openapi',      path: '/openapi',      label: t('menu.openapi'), icon: 'bi-file-code' },
    { name: 'backup',       path: '/backup',       label: t('menu.backup'),    icon: 'bi-archive',
      requiresFlag: 'backupEnabled', requiresRole: 'admin' },
    { name: 'secure-columns', path: '/secure-columns', label: t('menu.secureColumns'), icon: 'bi-shield-lock',
      requiresFlag: 'secureColumnsEnabled' },
    { name: 'ha',           path: '/ha',           label: t('menu.ha'),      icon: 'bi-diagram-2',
      requiresFlag: 'haEnabled' },
    { name: 'users',        path: '/users',        label: t('menu.users'),   icon: 'bi-people',
      requiresRole: 'admin' },
    // 연동 업체 계정 — 콘솔 계정과 분리된 realm='user' / role='vendor' 계정
    { name: 'api-users',    path: '/api-users',    label: t('apiUsers.title'), icon: 'bi-hdd-network',
      requiresRole: 'admin' },
  ]},
]));

/** flag 또는 role 기준으로 item 가시 여부 */
function itemVisible(item) {
  if (item.requiresFlag) {
    if (item.name !== 'ai-studio' && !enterpriseEdition.value) return false;
    if (requiresSetup(item) && auth.user?.role !== 'admin') return false;
  }
  if (item.requiresRole) {
    const userRole = auth.user?.role;
    if (userRole !== item.requiresRole) return false;
  }
  return true;
}

/** flag 필터가 적용된 메뉴 (템플릿에서 사용). 그룹 안이 모두 숨겨지면 그룹도 숨김 */
const visibleMenuGroups = computed(() =>
  menuGroups.value
    .map((g) => ({ ...g, items: g.items.filter(itemVisible) }))
    .filter((g) => g.items.length > 0)
);

/** 전체 아이템을 평탄화한 리스트 — 현재 라우트 매칭용 (숨김 상관없이 항상 매칭) */
const allItems = computed(() => menuGroups.value.flatMap(g => g.items));

// v1.7.8: 커맨드 팔레트에 넘길 목록 — 권한/플래그로 걸러진 것만 (숨긴 메뉴로 점프하면 안 된다)
const allVisibleItems = computed(() => visibleMenuGroups.value.flatMap((g) => g.items).filter(m => !m.modal && !requiresSetup(m)));
const featureKey = { aiAssistantEnabled:'aiAssistantEnabled', mciLabEnabled:'mciSandbox', mciGeneratorEnabled:'mciGenerator', remoteSupportEnabled:'remoteSupport', haEnabled:'ha', backupEnabled:'backup', secureColumnsEnabled:'secureColumns' };
function requiresSetup(item) { return !!item.requiresFlag && !uiFlags[item.requiresFlag]; }
function openModule(item) {
  drawerOpen.value = false;
  if (item.modal) openFeatures('license');
  else if(item.name==='integration-assistant' && canSetupAi.value) setupRef.value?.open();
  else if(item.name==='integration-assistant')openFeatures('aiAssistantEnabled');
  else openFeatures(featureKey[item.requiresFlag]);
}

/**
 * 자식 라우트 → 부모 메뉴 이름 매핑.
 * 예: 'scenario-edit' 는 '시나리오 테스트' 메뉴 하위이므로 상단 제목을 '시나리오 테스트' 로 표시.
 * 여기에 키-값을 추가하면 해당 라우트도 같은 제목을 쓰도록 할 수 있다.
 */
const CHILD_ROUTE_TO_PARENT = {
  'scenario-edit':       'scenarios',
  'scenario-run':        'scenarios',
  'controller-edit':     'controllers',
  'controller-new':      'controllers',
  'mci-controller-new':  'controllers',
  'mci-controller-edit': 'controllers',
  'mci-templates':       'controllers',
  'mci-abbreviations':   'controllers',
  'service-edit':        'services',
  'service-new':         'services',
  'sql-edit':            'sqls',
  'sql-new':             'sqls',
  // 화면 디자이너의 자식 라우트 — 상단 제목은 항상 '화면 디자이너'
  'screen-project-edit': 'screen-projects',
  'screen-studio':       'screen-projects',
};

const pageTitle = computed(() => {
  // 1) 메뉴에 직접 있는 라우트
  let m = allItems.value.find((x) => x.name === route.name);
  if (m) return m.label;
  // 2) 자식 라우트 → 부모 메뉴로 매핑
  const parentName = CHILD_ROUTE_TO_PARENT[route.name];
  if (parentName) {
    m = allItems.value.find((x) => x.name === parentName);
    if (m) return m.label;
  }
  return 'Aidot Express';
});

// 로그아웃 확인 Bootstrap 모달 — 실수 클릭 방지
const showLogoutConfirm = ref(false);
const logoutConfirmBtn = ref(null);   // 모달 열릴 때 '로그아웃' 버튼에 자동 focus
const loggingOut = ref(false);

/* ── v1.7.8: Ctrl/Cmd+K 커맨드 팔레트 ─────────────────────────────────── */
const paletteOpen = ref(false);

function onGlobalKeydown(e) {
  // 입력 중에도 열려야 한다 (검색창에서 바로 다른 화면으로 점프하는 게 흔한 패턴)
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    paletteOpen.value = !paletteOpen.value;
  }
}
onMounted(() => window.addEventListener('keydown', onGlobalKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKeydown));

/* ── v1.7.8: 좁은 화면용 사이드바 드로어 ──────────────────────────────────
   992px 이하에서는 사이드바가 본문 위로 뜨는 오버레이가 된다 (admin.css @media).
   그때 상단바 토글은 '접기' 가 아니라 '열기/닫기' 로 동작해야 한다. */
const drawerOpen = ref(false);
const isNarrow = ref(false);
function syncNarrow() { isNarrow.value = window.innerWidth <= 992; }
onMounted(() => { syncNarrow(); window.addEventListener('resize', syncNarrow); });
onBeforeUnmount(() => window.removeEventListener('resize', syncNarrow));

function onToggleSidebar() {
  if (isNarrow.value) drawerOpen.value = !drawerOpen.value;
  else collapsed.value = !collapsed.value;
}
// 화면을 옮기면 드로어는 닫는다 (모바일에서 메뉴가 남아 본문을 가리는 것 방지)
watch(() => route.fullPath, () => { drawerOpen.value = false; });

/* ── v1.7.8: 다크 모드 ────────────────────────────────────────────────────
   Bootstrap 5.3 의 [data-bs-theme] 를 <html> 에 붙이면 card/table/modal/form 이 따라온다.
   커스텀 영역(사이드바·상단바)은 admin.css 의 --ax-* 변수로 함께 전환된다. */
function applyTheme(mode) {
  const m = mode === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-bs-theme', m);
}
applyTheme(readPref(PREF_KEYS.theme, 'light'));

/* v1.7.9: 표 밀도 — 분석용 사용자와 가벼운 사용자의 적정 행 높이는 다르다.
   admin.css 의 [data-density] 가 --ax-row-py / --ax-fs-body 를 갈아끼운다. */
function applyDensity(mode) {
  const m = ['compact', 'comfortable', 'spacious'].includes(mode) ? mode : 'comfortable';
  document.documentElement.setAttribute('data-density', m);
}
applyDensity(readPref(PREF_KEYS.density, 'comfortable'));

/* v1.7.5: 우측 상단 사용자 메뉴 (아이콘 클릭 → 설정 / 로그아웃) */
const userMenuOpen = ref(false);
const showSettings = ref(false);
const settingsFocus = ref('');
function openFeatures(focus='aiAssistantEnabled') {
  if(auth.user?.role!=='admin')return;
  closeUserMenu();settingsFocus.value=focus;showSettings.value=true;
}
async function openAiTools(){
  showSettings.value=false;
  await nextTick();
  setupRef.value?.open();
}
watch(() => uiFlags.aiAssistantEnabled, (active) => {
  if (!active && ['ai-studio','integration-assistant'].includes(route.name)) router.replace({name:'home'});
});

function toggleUserMenu() { userMenuOpen.value = !userMenuOpen.value; }
function closeUserMenu() { userMenuOpen.value = false; }

function openSettings() {
  settingsFocus.value = "";
  closeUserMenu();
  showSettings.value = true;
}

/** 설정 대화상자에서 표시 설정이 바뀌면 즉시 반영 */
function onPrefsChanged(p) {
  rememberSidebar.value = !!p.rememberSidebar;
  if (rememberSidebar.value) writePref(PREF_KEYS.sidebarCollapsed, collapsed.value);
  if (p.theme) applyTheme(p.theme);
  if (p.density) applyDensity(p.density);
}

function onLogout() {
  closeUserMenu();
  // [설정 → 화면] 에서 확인을 껐다면 바로 로그아웃
  if (!readPref(PREF_KEYS.confirmLogout, true)) { confirmLogout(); return; }
  showLogoutConfirm.value = true;
  // 다음 tick 에 버튼으로 포커스 (Enter 키로 바로 확인 가능)
  setTimeout(() => { logoutConfirmBtn.value?.focus(); }, 50);
}

async function confirmLogout() {
  if (loggingOut.value) return;
  loggingOut.value = true;
  try {
    await auth.logout();
    // auth.logout 내부에서 clearLocal → uiFlags.clear() 호출됨
    showLogoutConfirm.value = false;
    router.push('/login');
  } finally {
    loggingOut.value = false;
  }
}

function cancelLogout() {
  if (loggingOut.value) return;
  showLogoutConfirm.value = false;
}

// 로그인된 상태에서 MainLayout 진입 시 한 번만 플래그 로드
onMounted(() => {
  if (auth.isLoggedIn && !uiFlags.loaded) {
    uiFlags.load();
  }
});
</script>

<template>
  <div class="app-shell">
    <!-- 사이드바 -->
    <!-- 좁은 화면에서 드로어가 열려 있으면 본문을 덮는 백드롭 -->
    <div v-if="isNarrow && drawerOpen" class="sidebar-backdrop" @click="drawerOpen = false"></div>

    <aside class="sidebar pinned" :class="{ collapsed: collapsed && !isNarrow, 'drawer-open': drawerOpen }" :inert="isNarrow && !drawerOpen" @keydown.esc="drawerOpen = false">
      <div class="brand">
        <img class="brand-logo" src="../assets/aidot-express.png" width="32" height="32" alt="" />
        <span>Aidot Express</span>
        <!-- ★ v1.15.4 — 접기 단추는 **접히는 쪽(사이드바)** 안에 둔다.
             본문 쪽에 있으면 "무엇을 접는 단추인지" 가 헷갈린다. -->
        <button v-if="!isNarrow" class="rail-toggle" @click="onToggleSidebar"
                :title="collapsed ? t('mainLayout.k11') : t('mainLayout.k12')"
                :aria-label="collapsed ? t('mainLayout.k11') : t('mainLayout.k12')">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <!-- 왼쪽 벽(고정) + 접히는 화살표. 접힌 상태에서는 좌우가 뒤집힌다 -->
            <rect x="3" y="4" width="2.6" height="16" rx="1.1" fill="currentColor" opacity=".9" />
            <rect x="7.6" y="4" width="13.4" height="16" rx="2.4" fill="none"
                  stroke="currentColor" stroke-width="1.6" opacity=".45" />
            <path :d="collapsed ? 'M11.4 8.6 L15 12 L11.4 15.4' : 'M16.6 8.6 L13 12 L16.6 15.4'"
                  fill="none" stroke="currentColor" stroke-width="1.9"
                  stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
      <nav class="menu">
        <template v-for="(g, gi) in visibleMenuGroups" :key="gi">
          <!-- 그룹 구분선 (첫 그룹 제외) -->
          <hr v-if="gi > 0" class="menu-sep" />
          <!-- 그룹 헤더 (이름 있을 때만) -->
          <div v-if="g.group" class="menu-group-header">{{ g.group }}</div>
          <!-- 그룹 아이템 -->
          <template v-for="m in g.items" :key="m.name">
            <button v-if="m.modal || requiresSetup(m)" class="menu-item module-link" type="button"
                    :data-menu="m.name" :aria-label="m.label" :title="m.modal ? m.label : m.label+' · '+tr('설정 열기','Open settings')"
                    @click="openModule(m)">
              <ConsoleGlyph :name="m.name" /><span>{{ m.label }}</span>
              <small v-if="!m.modal && (!collapsed || isNarrow)" class="menu-config">{{ tr('설정','Set up') }}</small>
            </button>
            <RouterLink v-else :to="m.path" class="menu-item" :data-menu="m.name"
                        :class="{active:route.name===m.name}" :aria-label="m.label" :title="collapsed && !isNarrow ? m.label : undefined"
                        @click="drawerOpen = false">
              <ConsoleGlyph :name="m.name"/><span>{{ m.label }}</span>
            </RouterLink>
          </template>
        </template>
      </nav>

      <!-- 버전 표시 — 지금 돌고 있는 서버가 어떤 빌드인지 항상 보이게 -->
      <div class="sidebar-version" :title="versionTitle" :aria-label="editionLabel+' '+serverVersion.version">
        <strong class="edition-mark" :class="{enterprise:enterpriseEdition}" :title="editionLabel">
          <i class="bi" :class="enterpriseEdition ? 'bi-buildings' : 'bi-box'" aria-hidden="true"></i>
          {{ collapsed && !isNarrow ? (enterpriseEdition?'ENT':'PUB') : editionLabel }}
        </strong>
        <span v-if="!collapsed || isNarrow">v{{ serverVersion.version }}</span>
      </div>
    </aside>

    <!-- 메인 -->
    <div class="main">
      <div class="topbar">
        <!-- 좁은 화면에서는 사이드바가 서랍으로 뜨므로 여는 단추가 본문 쪽에 있어야 한다 -->
        <button v-if="isNarrow" class="toggle-btn" @click="onToggleSidebar" :aria-expanded="drawerOpen" :aria-label="t('mainLayout.k14')"
                :title="drawerOpen ? t('mainLayout.k13') : t('mainLayout.k14')">
          <i class="bi bi-list"></i>
        </button>
        <h5>{{ pageTitle }}</h5>

        <!-- ★ v1.39.0 — 지금 어떤 방식으로 도는지.
             설치본 서버를 켜 둔 채 콘솔만 npm start 로 띄우면 화면이 똑같아
             어느 쪽을 보고 있는지 알 수 없다. 그것 때문에 실제로 한참 헤맸다. -->
        <span v-if="runMode" class="run-badge" :class="`run-${runMode.id}`" :title="runMode.hint">
          <i class="bi" :class="runModeIcon"></i>{{ runMode.label }}
        </span>
        <button class="btn btn-sm btn-outline-secondary me-2 d-none d-md-inline-flex align-items-center"
                :title="t('mainLayout.k7')" @click="paletteOpen = true">
          <i class="bi bi-search me-1"></i><span class="cmdk-key">Ctrl</span><span class="cmdk-key ms-1">K</span>
        </button>
        <!-- v1.7.5: 사용자 아이콘 → 드롭다운(설정 / 로그아웃). 로그아웃 버튼은 이 안으로 옮겼다. -->
        <div class="user-area">
          <button class="user-btn" type="button" @click="toggleUserMenu"
                  :aria-expanded="userMenuOpen" aria-haspopup="menu" :title="t('mainLayout.k8')">
            <i class="bi bi-person-circle"></i>
            <span class="user-name">{{ user?.name || user?.username || user?.sub }}</span>
            <i class="bi bi-chevron-down user-caret" :class="{ open: userMenuOpen }"></i>
            <span v-if="auth.user?.mustChangePassword" class="user-dot" :title="t('mainLayout.k9')"></span>
          </button>

          <!-- 바깥 클릭으로 닫기 — 커스텀 디렉티브 없이 투명 백드롭으로 처리 -->
          <div v-if="userMenuOpen" class="user-menu-backdrop" @click="closeUserMenu"></div>
          <div v-if="userMenuOpen" class="user-menu shadow" role="menu">
            <div class="user-menu-head">
              <div class="fw-semibold text-truncate">{{ user?.name || user?.username }}</div>
              <div class="small text-secondary text-truncate">{{ user?.email || user?.username }}</div>
            </div>
            <button class="user-menu-item" role="menuitem" @click="openSettings">
              <i class="bi bi-gear me-2"></i>{{ t('mainLayout.k1') }}
              <span v-if="auth.user?.mustChangePassword"
                    class="badge bg-warning text-dark ms-auto">{{ t('mainLayout.k2') }}</span>
            </button>
            <button v-if="canSetupAi" class="user-menu-item" role="menuitem" @click="closeUserMenu(); setupRef?.open()">
              <i class="bi bi-cpu me-2"></i>{{ tr('MCI 모델 설정','MCI model settings') }}
            </button>
            <button v-if="auth.user?.role === 'admin'" class="user-menu-item" role="menuitem" @click="openFeatures('license')" ><i class="bi bi-key me-2"></i>{{t('productPermit.title')}}</button>
            <div class="user-menu-sep"></div>
            <button class="user-menu-item text-danger" role="menuitem" @click="onLogout">
              <i class="bi bi-box-arrow-right me-2"></i>{{ t('mainLayout.k3') }}
            </button>
          </div>
        </div>
      </div>
      <div class="content" ref="contentRef">
        <!-- v1.2.0: 초기(기본) 비밀번호 사용 중 안내 — 변경 전까지 모든 화면 상단에 표시 -->
        <div v-if="auth.user?.mustChangePassword && !pwBannerDismissed"
             class="alert alert-warning d-flex align-items-center py-2 px-3 mb-3 shadow-sm" role="alert">
          <i class="bi bi-shield-exclamation me-2" style="font-size:1.2rem;"></i>
          <div class="flex-grow-1 small">
            <strong>{{ t('menu.pwBanner') }}</strong>
            {{ t('menu.pwBannerAction') }} —
            <button type="button" class="btn btn-link alert-link p-0 align-baseline"
                    @click="openSettings">{{ t('menu.pwBannerPath') }}</button>
            <span class="text-muted">{{ t('menu.pwBannerRule') }}</span>
          </div>
          <button type="button" class="btn-close ms-2" :aria-label="t('mainLayout.k10')" @click="pwBannerDismissed = true"></button>
        </div>
        <AiSetup v-if="canSetupAi" ref="setupRef" />
        <RouterView v-slot="{ Component }">
          <component :is="Component" v-if="route.name === 'ai-studio'" @settings="openFeatures()" />
          <component :is="Component" v-else />
        </RouterView>
      </div>
    </div>

    <!-- v1.7.5: 설정 대화상자 -->
    <SettingsDialog :open="showSettings" :feature-focus="settingsFocus" @ai-tools="openAiTools" @close="showSettings = false" @prefs-changed="onPrefsChanged" />


    <!-- v1.7.8: 빠른 이동 팔레트 -->
    <CommandPalette :open="paletteOpen" :menu="allVisibleItems" @close="paletteOpen = false" />

    <!-- v1.7.7: 전역 확인 대화상자 (window.confirm 대체) -->
    <ConfirmDialog />

    <!-- Phase 23: 전역 toast 알림 컨테이너 -->
    <ToastContainer />

    <!-- 로그아웃 확인 Bootstrap 모달 -->
    <div v-if="showLogoutConfirm"
         class="modal fade show d-block logout-modal"
         tabindex="-1"
         role="dialog"
         aria-modal="true"
         aria-labelledby="logoutModalTitle"
         @keydown.esc="cancelLogout"
         @mousedown.self="cancelLogout">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content shadow">
          <div class="modal-header">
            <h5 id="logoutModalTitle" class="modal-title">
              <i class="bi bi-box-arrow-right text-primary me-2"></i>{{ t('mainLayout.k3') }}
            </h5>
            <button type="button"
                    class="btn-close"
                    :aria-label="t('mainLayout.k10')"
                    :disabled="loggingOut"
                    @click="cancelLogout"></button>
          </div>
          <div class="modal-body">
            <div class="d-flex align-items-start">
              <i class="bi bi-question-circle-fill text-warning fs-3 me-3"></i>
              <div>
                <p class="mb-1 fw-semibold">{{ t('mainLayout.k4') }}</p>
                <p class="mb-0 small text-secondary">
                  {{ t('mainLayout.k5') }}
                </p>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button"
                    class="btn btn-secondary"
                    :disabled="loggingOut"
                    @click="cancelLogout">
              {{ t('mainLayout.k6') }}
            </button>
            <button ref="logoutConfirmBtn"
                    type="button"
                    class="btn btn-primary"
                    :disabled="loggingOut"
                    @click="confirmLogout"
                    @keydown.enter="confirmLogout">
              <span v-if="loggingOut" class="spinner-border spinner-border-sm me-2"
                    role="status" aria-hidden="true"></span>
              <i v-else class="bi bi-box-arrow-right me-1"></i>
              {{ loggingOut ? t('mainLayout.k15') : t('mainLayout.k3') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ★ v1.39.0 — 실행 방식 배지 (제목 옆)
   세 가지를 색으로 구분한다. 눈에 띄되 제목을 가리지 않을 만큼만. */
.run-badge {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  margin-left: .75rem;        /* 제목과 붙지 않게 */
  margin-right: auto;         /* 나머지는 오른쪽으로 밀어 둔다 */
  padding: .2rem .55rem;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: .72rem;
  font-weight: 600;
  letter-spacing: .01em;
  line-height: 1.4;
  white-space: nowrap;
  cursor: default;
  user-select: none;
}
.run-badge .bi { font-size: .8rem; }

/* 설치본 — 이 화면이 설치된 앱의 것이라는 뜻 */
.run-installed { background: #e7f1ff; border-color: #b6d4fe; color: #0a58ca; }
/* 배포 빌드를 직접 실행 */
.run-release   { background: #e8f6ec; border-color: #b7e0c3; color: #146c43; }
/* 개발 — 가장 자주 보게 되므로 조용한 색으로 */
.run-dev       { background: #f3f4f6; border-color: #dfe3ea; color: #5a6270; }

@media (prefers-color-scheme: dark) {
  .run-installed { background: #12294a; border-color: #1d3f6e; color: #8fc0ff; }
  .run-release   { background: #12301f; border-color: #1d4d31; color: #7fd6a0; }
  .run-dev       { background: #1d2432; border-color: #2b3446; color: #9aa1b2; }
}

/* 좁은 화면에서는 글자를 감추고 아이콘만 — 제목이 밀리면 안 된다 */
@media (max-width: 640px) {
  .run-badge { margin-left: .5rem; padding: .2rem .35rem; font-size: 0; gap: 0; }
  .run-badge .bi { font-size: .85rem; }
}

/* 사이드바 헤더 오른쪽 끝의 접기 단추 */
.rail-toggle {
  margin-left: auto; display: inline-flex; align-items: center; justify-content: center;
  width: 30px; height: 30px; border: 0; border-radius: 8px;
  background: transparent; color: currentColor; opacity: .62; cursor: pointer;
  transition: background .15s ease, opacity .15s ease, transform .15s ease;
}
.rail-toggle:hover { background: rgba(255, 255, 255, .12); opacity: 1; }
.rail-toggle:active { transform: scale(.94); }
/* 접힌 상태에서는 로고 아래로 내려 가운데 정렬 (폭이 좁아 나란히 둘 수 없다) */
.sidebar.collapsed .brand { flex-wrap: wrap; justify-content: center; }
.sidebar.collapsed .rail-toggle { margin: 6px auto 0; }

/* 로그아웃 모달 — 배경 반투명 덮기 (Bootstrap 기본 modal 은 backdrop 이 별도 DOM) */
.logout-modal {
  background: rgba(0, 0, 0, 0.45);
  z-index: 1060;
}
.brand-logo {
  display: block;
  flex-shrink: 0;
  margin-right: 10px;
}
.sidebar .menu {min-height:0}
.sidebar .module-link {background:transparent;border:0;width:100%;text-align:left;font-family:inherit;line-height:inherit;}
.sidebar .module-link:hover {background:var(--ax-sidebar-hover)}
.menu-item span {overflow:hidden;text-overflow:ellipsis;min-width:0}
.menu-config {margin-left:auto;font-size:10.5px;line-height:1.45;border-radius:5px;padding:2px 5px;color:#35558c;background:#eaf1ff;font-weight:600}
.sidebar .sidebar-version {margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:4px;flex-shrink:0;
  padding:13px 16px;color:#516482;font-size:12px;font-weight:550;border-top:1px solid var(--bs-border-color);font-variant-numeric:tabular-nums;}
.edition-mark {display:inline-flex;align-items:center;gap:6px;letter-spacing:.02em;color:#164fa2;background:#eaf3ff;
  padding:5px 10px;border-radius:8px;font-size:12px;border:1px solid #72b7ff42;line-height:1.3}
.edition-mark.enterprise {color:#864508;background:#fff3d7;border-color:#f6d798}
:is(html[data-bs-theme="dark"]) .sidebar-version {color:#b8c8e1}
:is(html[data-bs-theme="dark"]) .menu-config {color:#d2e4ff;background:#324568}
:is(html[data-bs-theme="dark"]) .edition-mark {color:#c5e4ff;background:#223f63}
:is(html[data-bs-theme="dark"]) .edition-mark.enterprise {color:#ffe3a3;background:#514025;border-color:#856633}
.sidebar.collapsed .sidebar-version {justify-content:center;padding:12px 0}
.sidebar.collapsed .edition-mark {font-size:10px;padding:5px 6px}
.sidebar.collapsed .edition-mark i {display:none}
</style>
