import { defineStore } from 'pinia';
import http, { getSessionVersion } from '../api/http.js';
import {setConsoleBxp} from '../utils/apiUrl.js';

/**
 * UI feature flags — 서버의 config 를 읽어 메뉴/라우트 조건부 렌더에 사용.
 *
 *  로드 시점:
 *    - 로그인 성공 직후 (auth.login / silentRefresh)
 *    - 앱 초기화 시 한 번 (main.js 에서 try-load, 미로그인이면 조용히 skip)
 *
 *  서버 엔드포인트: GET /api/admin/system/ui-flags  → { data: { mciGeneratorEnabled: boolean } }
 *
 *  주의: 이 store 는 UI 가림용일 뿐, 실제 보안 경계는 서버 측 guard 가 담당한다.
 *  (MciControllerController 가 config.mci.generatorEnabled 를 직접 체크하여 404 반환)
 */
export const useUiFlagsStore = defineStore('ui-flags', {
  state: () => ({
    /** 서버에서 flag 를 성공적으로 조회했는지 여부. false 면 모든 optional 메뉴 숨김. */
    loaded: false,
    flags: null, aiAssistantEnabled:true, studioRevision:0,

    /** EAI 코드 생성기 (UI + API) 활성화 여부. default false (disable). */
    mciLabEnabled: false,
    aiSetupAvailable: false,
    mciGeneratorEnabled: false,
    /* ★ v1.25.0 — 엔터프라이즈 메뉴. 서버가 켜 줘야 보인다. */
    remoteSupportEnabled: false,
    backupEnabled: false,
    secureColumnsEnabled: false,
    haEnabled: false,
  }),
  getters: {
    enterpriseActive: state => typeof __AIDOT_EDITION__!=='undefined' && __AIDOT_EDITION__==='full' &&
      state.loaded && state.flags?.edition==='full',
  },
  actions: {
    /**
     * 서버에서 flag 들을 읽어온다.
     *  - 미로그인/에러 시 조용히 실패하고 모든 flag 를 false 로 유지.
     *  - 반복 호출해도 안전.
     */
    async load() {
      try {
        // 짧은 timeout — DB 에러 등으로 서버가 응답 못할 때 메뉴 네비게이션이
        // 무한 pending 되지 않도록 보호. 실패하면 flag 초기값(false) 유지.
        const version = getSessionVersion();
        const r = await http.get('/api/admin/system/ui-flags', { timeout: 3000 });
        const d = r.data?.data ?? {};
        if (version !== getSessionVersion()) return;
        this.flags=d;
        setConsoleBxp(d.edition === 'full' && d.bxpActive === true);
        this.aiAssistantEnabled=d.aiAssistantEnabled!==false;
        this.remoteSupportEnabled=false;
        this.mciLabEnabled = !!d.mciLabEnabled;
        this.aiSetupAvailable = !!d.aiSetupAvailable;
        this.mciGeneratorEnabled = !!d.mciGeneratorEnabled;
        this.backupEnabled = !!d.backupEnabled;
        this.secureColumnsEnabled = !!d.secureColumnsEnabled;
        this.haEnabled = !!d.haEnabled;
        if (typeof __AIDOT_EDITION__ !== 'undefined' && __AIDOT_EDITION__ === 'full' && d.edition==='full' && d.remoteSupportAvailable) {
          const status = await http.get('/api/admin/remote-support/status', { timeout: 3000 }).catch(() => null);
          if (version !== getSessionVersion()) return;
          this.remoteSupportEnabled = status?.data?.data?.enabled === true;
        }
        this.loaded = true;
      } catch (_) {
        // auth 실패/네트워크 에러/timeout: flag 초기값 유지 (default false)
        this.loaded = false;
      }
    },
    /** 로그아웃 시 reset */
    clear() {
      setConsoleBxp(false);
      this.$reset();
      this.loaded = false;
      this.mciLabEnabled = false;
      this.aiSetupAvailable = false;
      this.mciGeneratorEnabled = false;
    },
  },
});
