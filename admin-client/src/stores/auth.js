import {t} from '../composables/useI18n';
import { defineStore } from 'pinia';
import http, { setAccessToken, refreshSession, onSessionChange, getSessionVersion } from '../api/http';
import { useUiFlagsStore } from './uiFlags';
import { requestPasskey } from '../api/passkeys';

export const useAuthStore = defineStore('admin-auth', {
  state: () => ({
    user: null,
    accessToken: null,
    sessionExpired: false,
    pendingIdentity: null,
    recoveryCodes: [],
  }),
  getters: {
    isLoggedIn: (s) => !!s.accessToken && !!s.user,
  },
  actions: {
    async signup(payload) {
      const r = await http.post('/api/admin/auth/signup', payload);
      return r.data;
    },
    _watchSession() {
      if (this._sessionUnsubscribe) return;
      this._sessionUnsubscribe = onSessionChange(session => {
        this.accessToken = session?.accessToken || null;
        this.user = session?.user || null;
        this.sessionExpired = !session;
        if (!session) { try { useUiFlagsStore().clear(); } catch {} }
      });
    },
    async login({ username, password }) {
      this._watchSession();
      const version = getSessionVersion();
      const r = await http.post('/api/admin/auth/login', { username, password });
      if (version !== getSessionVersion()) throw new Error('Login cancelled');
      const { accessToken, user, ...challenge } = r.data.data;
      if (accessToken) this._setAuth(accessToken, user);
      else this.pendingIdentity = challenge;
      this.recoveryCodes = challenge.recoveryCodes || [];
      // 로그인 성공 시 UI flag 로드 (실패해도 기본값 false 로 유지)
      try { await useUiFlagsStore().load(); } catch {}
      return r.data;
    },
    async loginWithPasskey() {
      this._watchSession();
      const version = getSessionVersion();
      const data = await requestPasskey(false);
      if (version !== getSessionVersion() || !data.accessToken || !data.user) throw Error('Login cancelled');
      this.cancelChallenge();
      this._setAuth(data.accessToken, data.user);
      try { await useUiFlagsStore().load(); } catch {}
    },
    async continueLogin(input) {
      if (!this.pendingIdentity?.challengeToken) throw new Error(t('securityCommon.restartHelp'));
      const version = getSessionVersion();
      const r = await http.post('/api/admin/auth/continue', {
        challengeToken: this.pendingIdentity.challengeToken, ...input,
      });
      if (version !== getSessionVersion()) throw new Error('Login cancelled');
      const data = r.data.data;
      if (data.recoveryCodes) this.recoveryCodes = [...data.recoveryCodes];
      if (data.accessToken) {
        this.pendingIdentity = null;
        this._setAuth(data.accessToken, data.user);
      } else this.pendingIdentity = { ...this.pendingIdentity, ...data, secret: data.secret, otpauthUri: data.otpauthUri };
      return r.data;
    },
    cancelChallenge() { this.pendingIdentity = null; this.recoveryCodes = []; },
    async logout() {
      this.clearLocal();
      try { await http.post('/api/admin/auth/logout'); } catch {}
    },
    async silentRefresh() {
      try {
        this._watchSession();
        await refreshSession();
        // refresh 성공 시에도 flag 최신화
        try { await useUiFlagsStore().load(); } catch {}
        return true;
      } catch {
        this.clearLocal();
        return false;
      }
    },
    _setAuth(token, user) {
      this._watchSession();
      this.sessionExpired = false;
      this.accessToken = token;
      this.user = user;
      setAccessToken(token);
    },
    clearLocal() {
      this.sessionExpired = false;
      this.accessToken = null;
      this.user = null;
      this.cancelChallenge();
      setAccessToken(null);
      // flag 도 reset — 로그아웃 상태에서 메뉴가 노출되지 않도록
      try { useUiFlagsStore().clear(); } catch {}
    },
  },
});
