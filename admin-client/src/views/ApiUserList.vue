<script setup>
/*
 * 연동 업체 계정 — users.role='vendor' 계정을 콘솔에서 발급·관리한다.
 *
 *  관리자 콘솔 계정(admin_users)과는 테이블부터 분리되어 있고 토큰 realm 도
 *  달라, 여기서 발급한 계정으로는 콘솔 API 를 호출할 수 없다.
 *
 *  화면 문구는 locales 의 apiUsers 사전을 사용해 언어 변경을 즉시 반영한다.
 */
import { ref, reactive, onMounted } from 'vue';
import http from '../api/http';
import { confirmDelete } from '../composables/useConfirm';
import { notifyError, notifySuccess } from '../composables/useNotify';
import { useFormat } from '../composables/useFormat';
import { useI18n } from '../composables/useI18n';
import { maskAccount } from '../composables/accountListPrivacy';
import { accountTicket } from '../composables/accountTicket';
import { useAccountPrivacy } from '../composables/useAccountPrivacy';

const fmt = useFormat();
const { t, locale } = useI18n();
const privacy = useAccountPrivacy(locale);
let ticketRequired = false;

const rows = ref([]);
const header = ref({ total: 0, page: 1, perPage: 20, totalPages: 1 });
const page = ref(1);
const perPage = ref(20);
const loading = ref(false);
const error = ref(null);

const editor = reactive({
  open: false, mode: 'create', id: null, saving: false, error: null,
  form: { name: '', username: '', email: '', password: '', status: 'active', orgText: '' },
});

const pwdReset = reactive({ open: false, id: null, username: '', newPassword: '', saving: false, error: null });

/* ------------------------------------------------------------ 목록 */

async function load() {
  privacy.hide();
  loading.value = true;
  error.value = null;
  try {
    const r = await http.get('/api/admin/api-users/paged', {
      params: { page: page.value, perPage: perPage.value },
    });
    const data = r.data?.data ?? {};
    ticketRequired = data.approvalTicketRequired === true;
    rows.value = data.rows ?? [];
    header.value = {
      total: data.total ?? 0, page: data.page ?? 1,
      perPage: data.perPage ?? 20, totalPages: data.totalPages ?? 1,
    };
  } catch (e) {
    error.value = e?.response?.data?.message || e.message;
  } finally {
    loading.value = false;
  }
}

function go(next) {
  if (next < 1 || next > header.value.totalPages) return;
  page.value = next;
  load();
}

onMounted(load);

/* ------------------------------------------------------------ 발급·수정 */

const parseOrgs = text =>
  String(text || '').split(/[\s,]+/).map(s => s.trim()).filter(Boolean);

function openCreate() {
  privacy.hide();
  editor.mode = 'create';
  editor.id = null;
  editor.error = null;
  Object.assign(editor.form, { name: '', username: '', email: '', password: '', status: 'active', orgText: '' });
  editor.open = true;
}

function openEdit(row) {
  privacy.hide();
  editor.mode = 'edit';
  editor.id = row.id;
  editor.error = null;
  Object.assign(editor.form, {
    name: row.name ?? '', username: row.username, email: row.email ?? '',
    password: '', status: row.status, orgText: (row.orgIds ?? []).join(', '),
  });
  editor.open = true;
}

function closeEditor() {
  editor.form.password = '';
  editor.open = false;
}

async function save() {
  editor.saving = true;
  editor.error = null;
  try {
    const approval = await accountTicket(ticketRequired, locale.value);
    if (!approval) return;
    const orgIds = parseOrgs(editor.form.orgText);
    if (editor.mode === 'create') {
      const created = await http.post('/api/admin/api-users', {
        name: editor.form.name || editor.form.username,
        username: editor.form.username,
        email: editor.form.email,
        password: editor.form.password,
        status: editor.form.status,
        orgIds,
      }, approval);
      notifySuccess(t('apiUsers.created', { username: maskAccount(created.data?.data?.username) }));
    } else {
      await http.put(`/api/admin/api-users/${editor.id}`, {
        name: editor.form.name, email: editor.form.email, status: editor.form.status,
      }, approval);
      await http.put(`/api/admin/api-users/${editor.id}/orgs`, { orgIds }, approval);
      notifySuccess(t('apiUsers.updated'));
    }
    closeEditor();
    await load();
  } catch (e) {
    editor.error = e?.response?.data?.message || e.message;
  } finally {
    editor.saving = false;
  }
}

/* ------------------------------------------------------------ 개별 동작 */

function openPasswordReset(row) {
  privacy.hide();
  Object.assign(pwdReset, { open: true, id: row.id, username: row.username, newPassword: '', error: null });
}

function closePasswordReset() {
  pwdReset.newPassword = '';
  pwdReset.open = false;
}

async function submitPasswordReset() {
  pwdReset.saving = true;
  pwdReset.error = null;
  try {
    const approval = await accountTicket(ticketRequired, locale.value);
    if (!approval) return;
    await http.put(`/api/admin/api-users/${pwdReset.id}/password`, { newPassword: pwdReset.newPassword }, approval);
    closePasswordReset();
    notifySuccess(t('apiUsers.passwordReset'));
    await load();
  } catch (e) {
    pwdReset.error = e?.response?.data?.message || e.message;
  } finally {
    pwdReset.saving = false;
  }
}

async function revoke(row) {
  privacy.hide();
  if (!await confirmDelete(t('apiUsers.confirmRevoke', { username: row.username }))) return;
  try {
    const approval = await accountTicket(ticketRequired, locale.value);
    if (!approval) return;
    const r = await http.post(`/api/admin/api-users/${row.id}/revoke`, undefined, approval);
    notifySuccess(t('apiUsers.revoked', { count: r.data?.data?.revoked ?? 0 }));
    await load();
  } catch (e) { notifyError(e?.response?.data?.message || e.message); }
}

async function unlock(row) {
  privacy.hide();
  try {
    const approval = await accountTicket(ticketRequired, locale.value);
    if (!approval) return;
    await http.post(`/api/admin/api-users/${row.id}/unlock`, undefined, approval);
    notifySuccess(t('apiUsers.unlocked'));
    await load();
  } catch (e) { notifyError(e?.response?.data?.message || e.message); }
}

async function remove(row) {
  privacy.hide();
  if (!await confirmDelete(t('apiUsers.confirmDelete', { username: row.username }))) return;
  try {
    const approval = await accountTicket(ticketRequired, locale.value);
    if (!approval) return;
    await http.delete(`/api/admin/api-users/${row.id}`, approval);
    notifySuccess(t('apiUsers.deleted'));
    await load();
  } catch (e) { notifyError(e?.response?.data?.message || e.message); }
}

const statusLabel = s => ({ active: t('apiUsers.active'), locked: t('apiUsers.locked'), disabled: t('apiUsers.disabled') }[s] ?? s);
const statusClass = s => ({ active: 'bg-success', locked: 'bg-warning text-dark', disabled: 'bg-secondary' }[s] ?? 'bg-secondary');
</script>

<template>
  <div class="container-fluid py-3">
    <div class="d-flex align-items-center mb-3">
      <h5 class="mb-0">{{ t('apiUsers.title') }}</h5>
      <span class="text-muted small ms-3">
        {{ t('apiUsers.subtitle') }}
      </span>
      <button class="btn btn-primary btn-sm ms-auto" @click="openCreate">{{ t('apiUsers.create') }}</button>
    </div>

    <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>

    <div class="table-responsive">
      <table @copy.prevent @dragstart.prevent @keydown.esc="privacy.hide" class="account-list table table-sm table-hover align-middle">
        <thead>
          <tr>
            <th style="width:5rem">ID</th>
            <th>{{ t('login.username') }}</th>
            <th>{{ t('common.name') }}</th>
            <th>{{ t('apiUsers.status') }}</th>
            <th>{{ t('apiUsers.allowedOrgs') }}</th>
            <th>{{ t('apiUsers.lastLogin') }}</th>
            <th style="width:20rem"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading"><td colspan="7" class="text-center text-muted py-4">{{ t('common.loading') }}</td></tr>
          <tr v-else-if="!rows.length"><td colspan="7" class="text-center text-muted py-4">{{ t('apiUsers.empty') }}</td></tr>
          <tr v-for="row in rows" :key="row.id">
            <td class="text-muted">{{ row.id }}</td>
            <td class="account-detail">
              <div class="d-flex gap-2 align-items-center">
                <code dir="auto">{{ privacy.text(row, 'username') }}</code>
                <button type="button" class="btn btn-sm btn-outline-secondary text-nowrap py-0"
                        data-testid="account-reveal" :aria-pressed="privacy.shown(row)"
                        :aria-label="privacy.accessibilityLabel(row)" @click="privacy.toggle(row)">
                  <i class="bi me-1" :class="privacy.shown(row) ? 'bi-eye-slash' : 'bi-eye'" aria-hidden="true"></i>
                  {{ privacy.label(row) }}
                </button>
              </div>
            </td>
            <td class="account-detail">{{ privacy.text(row, 'name') }}</td>
            <td><span class="badge" :class="statusClass(row.status)">{{ statusLabel(row.status) }}</span></td>
            <td>
              <span v-if="!row.orgIds?.length" class="text-danger small">{{ t('apiUsers.noOrgAccess') }}</span>
              <span v-for="org in row.orgIds" :key="org" class="badge bg-light text-dark border me-1">{{ org }}</span>
            </td>
            <td class="text-muted small">{{ row.last_login_at ? fmt.dateTime(row.last_login_at) : '—' }}</td>
            <td class="text-end">
              <button class="btn btn-outline-secondary btn-sm me-1" @click="openEdit(row)">{{ t('common.edit') }}</button>
              <button class="btn btn-outline-secondary btn-sm me-1" @click="openPasswordReset(row)">{{ t('login.password') }}</button>
              <button class="btn btn-outline-warning btn-sm me-1" @click="revoke(row)">{{ t('apiUsers.revoke') }}</button>
              <button v-if="row.status === 'locked'" class="btn btn-outline-info btn-sm me-1" @click="unlock(row)">{{ t('apiUsers.unlock') }}</button>
              <button class="btn btn-outline-danger btn-sm" @click="remove(row)">{{ t('common.delete') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <nav v-if="header.totalPages > 1" class="d-flex justify-content-center">
      <ul class="pagination pagination-sm">
        <li class="page-item" :class="{ disabled: header.page <= 1 }">
          <button class="page-link" @click="go(header.page - 1)">{{ t('apiUsers.previous') }}</button>
        </li>
        <li class="page-item disabled"><span class="page-link">{{ header.page }} / {{ header.totalPages }}</span></li>
        <li class="page-item" :class="{ disabled: header.page >= header.totalPages }">
          <button class="page-link" @click="go(header.page + 1)">{{ t('common.next') }}</button>
        </li>
      </ul>
    </nav>

    <!-- 발급 / 수정 -->
    <div v-if="editor.open" class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h6 class="modal-title">{{ t(editor.mode === 'create' ? 'apiUsers.create' : 'apiUsers.edit') }}</h6>
            <button class="btn-close" :aria-label="t('common.close')" @click="closeEditor()"></button>
          </div>
          <div class="modal-body">
            <div v-if="editor.error" class="alert alert-danger py-2">{{ editor.error }}</div>

            <label class="form-label small">{{ t('login.username') }}</label>
            <input v-model="editor.form.username" class="form-control form-control-sm mb-2"
                   :disabled="editor.mode === 'edit'" placeholder="vendor-a">

            <label class="form-label small">{{ t('apiUsers.vendorName') }}</label>
            <input v-model="editor.form.name" class="form-control form-control-sm mb-2" :placeholder="t('apiUsers.vendorPlaceholder')">

            <label class="form-label small">{{ t('apiUsers.email') }}</label>
            <input v-model="editor.form.email" class="form-control form-control-sm mb-2" placeholder="contact@vendor.example">

            <template v-if="editor.mode === 'create'">
              <label class="form-label small">{{ t('login.password') }} <span class="text-muted">{{ t('apiUsers.passwordPolicy') }}</span></label>
              <input v-model="editor.form.password" type="password" autocomplete="new-password" class="form-control form-control-sm mb-2"
                     :placeholder="t('apiUsers.passwordDelivery')">
              <div class="form-text small">{{ t('securityCommon.strictCredentialHint') }}</div>
            </template>

            <label class="form-label small">{{ t('apiUsers.status') }}</label>
            <select v-model="editor.form.status" class="form-select form-select-sm mb-2">
              <option value="active">{{ t('apiUsers.active') }}</option>
              <option value="disabled">{{ t('apiUsers.disabled') }}</option>
            </select>

            <label class="form-label small">{{ t('apiUsers.allowedOrgs') }}</label>
            <input v-model="editor.form.orgText" class="form-control form-control-sm" placeholder="ORG001, ORG002">
            <div class="form-text">
              {{ t('apiUsers.orgsHelp') }}
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="closeEditor()">{{ t('common.cancel') }}</button>
            <button class="btn btn-primary btn-sm" :disabled="editor.saving" @click="save">
              {{ t(editor.saving ? 'apiUsers.saving' : 'common.save') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 비밀번호 재설정 -->
    <div v-if="pwdReset.open" class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h6 class="modal-title">{{ t('apiUsers.resetPasswordTitle', { username: pwdReset.username }) }}</h6>
            <button class="btn-close" :aria-label="t('common.close')" @click="closePasswordReset()"></button>
          </div>
          <div class="modal-body">
            <div v-if="pwdReset.error" class="alert alert-danger py-2">{{ pwdReset.error }}</div>
            <input v-model="pwdReset.newPassword" type="password" autocomplete="new-password" class="form-control form-control-sm"
                   :placeholder="t('apiUsers.newPasswordPlaceholder')">
            <div class="form-text small">{{ t('securityCommon.strictCredentialHint') }}</div>
            <div class="form-text">{{ t('apiUsers.resetPasswordHelp') }}</div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="closePasswordReset()">{{ t('common.cancel') }}</button>
            <button class="btn btn-primary btn-sm" :disabled="pwdReset.saving" @click="submitPasswordReset">
              {{ t(pwdReset.saving ? 'apiUsers.saving' : 'common.save') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.account-list { -webkit-user-select: none; user-select: none; }
@media print { .account-list .account-detail { visibility: hidden; } }
</style>
