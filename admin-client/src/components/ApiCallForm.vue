<script setup>
import { consoleApiFetch, sameOriginApiUrl } from '../utils/apiUrl.js';
import { maskFileLinks } from '../utils/apiCollections.js';
import { activeRequirements, appendBodyKeys, editorRow, parameterHints, readBodyObject, requestFieldIssues, responseFields } from '../utils/apiParameterHints.js';
import http from '../api/http';
/* ⚠ 이 안의 <button> 에는 반드시 type="button" 을 준다.
   type 이 없으면 브라우저가 submit 으로 보고, 이 컴포넌트가 폼 안에 놓이는 순간
   [전송] 을 누를 때마다 **페이지 전체가 새로고침**된다(화면이 깜박이는 증상). */
/**
 * ApiCallForm — 단일 라우트를 호출하는 폼 + 응답 표시 (인라인).
 *
 * Props:
 *   route: { method, fullPath, handler }
 *
 * 모달이 아닌 페이지에 그대로 임베드되도록 본체만 가짐.
 */
import { DraftError, draftUrl, fieldBody, prepareRequest } from '../utils/apiRequestDraft.js';
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { useAuthStore } from '../stores/auth';
import CodeEditor from './CodeEditor.vue';
import { useI18n } from '../composables/useI18n';

/* ★ v1.20.0 — t() 를 쓰면 선언도 있어야 한다 */
const { t } = useI18n();

const props = defineProps({
  route: { type: Object, required: true },
  /** 폼 사전 채우기: { pathParams, queryParams, headers, body } */
  prefill: { type: Object, default: null },
  variables: { type: Object, default: () => ({}) },
  runOnly: { type: Boolean, default: false },
});
const emit = defineEmits(['called']);

const auth = useAuthStore();

// path 파라미터 (예: /:id, /:userId)
const pathParams = ref({});
const pathParamNames = computed(() => {
  const names = [];
  const re = /:([A-Za-z_][\w]*)/g;
  let m;
  while ((m = re.exec(props.route.fullPath)) !== null) names.push(m[1]);
  return [...new Set(names)];
});

// 쿼리/헤더/바디
const queryParams = ref([]);
const headers = ref([]);
const bodyText = ref('{\n  \n}');
const useAdminToken = ref(true);

const supportsBody = computed(() =>
  ['POST', 'PUT', 'PATCH'].includes((props.route.method || '').toUpperCase()),
);

// { key, value, type } rows are kept until the user requests raw JSON.
const bodyFields = ref([]);
/** body 수정 방식을 "필드 단위" 로 할지, 원시 JSON 에디터로 할지 토글 */
const bodyMode = ref('fields');  // 'fields' | 'json'

const hints = ref([]);
const hintLoading = ref(false);
const fieldIssues = ref([]);
const retryHints = ref(0);
const hintError = ref(false);
const objectError = ref(false);
// Both testers share this component. Only send the route template, never user input.
watch([() => props.route.method, () => props.route.fullPath, () => props.runOnly, retryHints], async ([method, fullPath, runOnly], _, onCleanup) => {
  hints.value = [];
  hintLoading.value = false;
  hintError.value = false;
  // Collections load each contract once before the batch, then check captured
  // values before every send in useApiWorkspace. Do not race a second lookup.
  if (runOnly) return;
  if (!fullPath || /^\/api\/admin(?:\/|$)/i.test(fullPath) || /[?#]/.test(fullPath) || /^(?:[a-z]+:)?\/\//i.test(fullPath)) return;
  const task = new AbortController();
  hintLoading.value = true;
  onCleanup(() => task.abort());
  try {
    const { data } = await http.get('/api/admin/routes/parameters', {
      params: { method, fullPath }, signal: task.signal, timeout: 6000,
    });
    if (task.signal.aborted) return;
    hints.value = parameterHints(data?.data?.parameters, pathParamNames.value, supportsBody.value);
  } catch (e) {
    // Older servers and restricted accounts may not provide parameter hints.
    if (!task.signal.aborted && ![401, 403, 404].includes(e.response?.status)) hintError.value = true;
  } finally {
    if (!task.signal.aborted) hintLoading.value = false;
  }
}, { immediate: true });

const rawBody = computed(() => bodyMode.value === 'json' && supportsBody.value);
const bodyObject = computed(() => readBodyObject(bodyText.value, true));
const insertable = computed(() => hints.value.filter(h => h.in !== 'path'));
const hasPartialUpdate = computed(() => hints.value.some(h => h.partial));
const hintByName = computed(() => new Map(hints.value.map(h => [h.name, h])));
const issueNames = computed(() => new Set(fieldIssues.value.map(issue => issue.name).filter(Boolean)));
const conditional = computed(() => {
  if (!hints.value.some(h => h.requiredIf)) return new Set();
  try {
    // Re-evaluate on input without sending data or modifying the user's template.
    return activeRequirements(hints.value, prepareRequest(props.route, getDraft(), props.variables));
  } catch {
    // While a JSON value or path is incomplete, keep the conditional label.
    return new Set();
  }
});
const required = hint => !!hint && (hint.required || conditional.value.has(hint.name));
function requirement(hint) {
  if (required(hint)) return t('apiCallForm.requiredField');
  if (hint.requiredIf) return t('apiCallForm.conditionalField');
  if (hint.unknown) return t('apiCallForm.unknownField');
  return t('apiCallForm.optionalField');
}
function originLabel(hint) {
  if (hint.source === 'developer') return t('apiCallForm.developer');
  if (hint.source === 'controller') return t('apiCallForm.controller');
  if (hint.source === 'mci') return 'EAI';
  if (hint.source === 'sql') return 'SQL';
  return '';
}
function ruleText(hint, rule) {
  if (!hint) return '';
  if (rule === 'type') return t('apiCallForm.ruleType', { value: hint.type });
  if (rule === 'enum') return t('apiCallForm.ruleEnum', { value: hint.enum?.join(', ') });
  if (rule === 'requiredIf') {
    return t('apiCallForm.requiredIf', { key: hint.requiredIf.field, value: JSON.stringify(hint.requiredIf.equals) });
  }
  if (rule === 'minimum' && hint.minimum == null) rule = 'exclusiveMinimum';
  if (rule === 'maximum' && hint.maximum == null) rule = 'exclusiveMaximum';
  return t('apiCallForm.' + rule, { value: hint[rule] });
}
const constraints = ['requiredIf', 'minLength', 'maxLength', 'minimum', 'exclusiveMinimum', 'maximum', 'exclusiveMaximum', 'enum', 'minItems', 'maxItems'];
function describeRule(hint) {
  const rules = constraints.filter(key => hint[key] != null);
  if (hint.format === 'email') rules.push('email');
  const text = rules.map(rule => ruleText(hint, rule));
  if (hint.nullable === true) text.push(t('apiCallForm.allowsNull'));
  if (hint.typed) text.unshift(ruleText(hint, 'type'));
  return text.join(' · ');
}
const details = computed(() => hints.value.map(hint => {
  const rows = (hint.itemRules || []).map(item => {
    const label = item.required ? 'requiredField' : item.requiredIf ? 'conditionalField' : item.unknown ? 'unknownField' : 'optionalField';
    return [item.name, t('apiCallForm.' + label), describeRule(item)].filter(Boolean).join(' · ');
  });
  return { hint, rows, source: originLabel(hint), text: describeRule(hint) };
}));
const hasDetails = computed(() => details.value.some(d => d.source || d.text || d.rows.length));
function issueText(issue) {
  if (issue.reason === 'chooseChange') return t('apiCallForm.chooseChange');
  const hint = hintByName.value.get(issue.name);
  if (issue.reason === 'items') {
    const row = t('apiCallForm.itemRow', { value: issue.row });
    const rule = hint?.itemRules?.find(r => r.name === issue.itemField);
    const code = issue.itemCode === 'required' ? 'missing' : issue.itemCode;
    const detail = rule && code ? ruleText(rule, code) : t('apiCallForm.itemObject');
    return [issue.name, row, issue.itemField, detail].filter(Boolean).join(' · ');
  }
  return issue.name + ' · ' + ruleText(hint, issue.reason);
}
// A deliberate invalid request is allowed only for the draft just reviewed.
watch([bodyText, bodyFields, bodyMode, queryParams, pathParams, hints, headers, useAdminToken, () => props.variables],
  () => { fieldIssues.value = []; }, { deep: true, flush: 'sync' });
const missingHints = computed(() => {
  if (!hints.value.length) return [];
  const keys = new Set(queryParams.value.filter(p => p.enabled !== false).map(p => p.key));
  if (rawBody.value) {
    for (const key of Object.keys(bodyObject.value ?? {})) keys.add(key);
  } else {
    for (const field of bodyFields.value) keys.add(field.key);
  }
  return insertable.value.filter(h => !keys.has(h.name));
});

function addMissingHints(only) {
  const missing = only ? missingHints.value.filter(h => h === only) : missingHints.value;
  if (!missing.length) return;
  const body = missing.filter(h => h.in === 'body');
  if (body.length && rawBody.value && !bodyObject.value) {
    objectError.value = true;
    return;
  }
  if (rawBody.value) {
    bodyText.value = appendBodyKeys(bodyText.value, body);
  } else {
    for (const h of body) bodyFields.value.push(editorRow(h));
  }
  for (const h of missing) {
    if (h.in !== 'query') continue;
    const existing = queryParams.value.find(p => p.key === h.name);
    if (existing) existing.enabled = true;
    else queryParams.value.push({ key: h.name, value: typeof h.value === 'object' ? '' : String(h.value ?? ''), enabled: true });
  }
}

watch(bodyText, () => { objectError.value = false; });

// 응답 상태
const sending = ref(false);
const responseStatus = ref(null);
const responseStatusText = ref('');
const responseTransport = ref('');
const responsePretty = ref('');
const responseTimeMs = ref(null);
const responseHeaders = ref({});
const sendError = ref(null);

function addQueryParam() { queryParams.value.push({ key: '', value: '', enabled: true }); }
function removeQueryParam(i) { queryParams.value.splice(i, 1); }
function addRequestCode() {
  // Phase 37 (patch-16): requestCode 위치를 method 에 맞게.
  //  POST/PUT/PATCH 에서 supportsBody 이고 bodyMode='fields' 라면 body 에 추가,
  //  그 외 (GET/DELETE) 또는 'json' 모드면 기존대로 query 에 추가.
  const code = `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  if (supportsBody.value && bodyMode.value === 'fields') {
    const existing = bodyFields.value.find((p) => p.key === 'requestCode');
    if (existing) existing.value = code;
    else bodyFields.value.push({ key: 'requestCode', value: code, type: 'string' });
    return;
  }
  const existing = queryParams.value.find((p) => p.key === 'requestCode');
  if (existing) existing.value = code;
  else queryParams.value.push({ key: 'requestCode', value: code, enabled: true });
}
function addHeader() { headers.value.push({ key: '', value: '', enabled: true }); }
function removeHeader(i) { headers.value.splice(i, 1); }

/**
 * Phase 37 (patch-16): body 필드 조작.
 *   +/- 버튼 및 type select 로 값 타입을 변환.
 */
function addBodyField() { bodyFields.value.push({ key: '', value: '', type: 'string' }); }
function removeBodyField(i) { bodyFields.value.splice(i, 1); }

// The edited field grid and raw JSON are independent until an explicit mode switch.
function showJson() {
  if (rawBody.value) return;
  try {
    bodyText.value = fieldBody(bodyFields.value);
    bodyMode.value = 'json';
    objectError.value = false;
    sendError.value = '';
  } catch (error) { sendError.value = draftMessage(error); }
}

function parseBodyTextToFields() {
  const parsed = readBodyObject(bodyText.value);
  if (!parsed) {
    objectError.value = true;
    return;
  }
  bodyFields.value = Object.entries(parsed).map(([key, v]) => ({
    key, type: typeof v === 'object' ? 'json' : typeof v,
    value: typeof v === 'object' ? JSON.stringify(v) : v,
  }));
  bodyMode.value = 'fields';
  objectError.value = false;
}

const copyRows = rows => (rows || []).map(row => ({ key: row.key ?? '', value: row.value ?? '', enabled: row.enabled !== false }));
const urlInputs = () => ({ pathParams: { ...pathParams.value }, queryParams: copyRows(queryParams.value) });
const builtUrl = computed(() => draftUrl(props.route.fullPath, urlInputs()));
const absoluteUrl = computed(() => {
  try { return sameOriginApiUrl(builtUrl.value); } catch { return builtUrl.value; }
});

function getDraft() {
  const draft = { ...urlInputs(), headers: copyRows(headers.value),
    useAdminToken: useAdminToken.value, bodyMode: bodyMode.value, body: '' };
  if (!supportsBody.value) return draft;
  if (rawBody.value) draft.body = bodyText.value;
  else {
    draft.bodyFields = bodyFields.value.map(f => ({ key: f.key, type: f.type, value: f.value }));
    // An unfinished grid is still a valid draft. Validate it when sending.
    try { draft.body = fieldBody(draft.bodyFields); } catch { /* retain the editable rows */ }
  }
  return draft;
}

const responseSize = ref(0);
const responseText = ref('');
const invalidFields = computed(() => responseFields(responseStatus.value, responseText.value));
const responseEditor = ref(null);
const responseSearch = ref('');
const searchIndex = ref(0);
const formatted = ref(true);
const copyState = ref('');
const responseBody = computed(() => formatted.value ? responsePretty.value : responseText.value);
const matches = computed(() => {
  const key = responseSearch.value.toLowerCase();
  const result = [];
  if (!key) return result;
  const body = responseBody.value.toLowerCase();
  for (let i = body.indexOf(key); i >= 0; i = body.indexOf(key, i + key.length)) result.push(i);
  return result;
});
function selectMatch(step) {
  const n = matches.value.length;
  searchIndex.value = n ? (searchIndex.value + step + n) % n : 0;
  const start = matches.value[searchIndex.value] ?? 0;
  responseEditor.value?.selectRange(start, n ? start + responseSearch.value.length : start);
}
watch([responseSearch, responseBody], () => { searchIndex.value = 0; selectMatch(0); }, { flush: 'post' });

let copyTimer;
async function copyResponse() {
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(responseBody.value);
    copyState.value = 'copied';
  } catch { copyState.value = 'copyError'; }
  copyTimer = setTimeout(() => { copyState.value = ''; }, 2000);
}
function clearResponse() {
  responseStatus.value = null;
  responseStatusText.value = '';
  responseTransport.value = '';
  responseText.value = responsePretty.value = '';
  responseHeaders.value = {};
  responseTimeMs.value = null;
  responseSize.value = 0;
  responseSearch.value = copyState.value = '';
  formatted.value = true;
  sendError.value = '';
}
function draftMessage(error) {
  return error instanceof DraftError ? t('apiCallForm.' + error.key, { name: error.field }) : t('apiCallForm.invalidRequest');
}

let active = null;
function cancel() {
  if (active) active.controller.abort();
}
function discardPending() {
  cancel();
  active = null;
  sending.value = false;
  clearTimeout(copyTimer);
}
onBeforeUnmount(discardPending);

watch(() => [props.route, props.prefill], () => {
  discardPending();
  clearResponse();
  const draft = props.prefill ?? {};
  pathParams.value = Object.fromEntries(pathParamNames.value.map(name => [name, draft.pathParams?.[name] ?? '']));
  queryParams.value = copyRows(draft.queryParams);
  headers.value = copyRows(draft.headers);
  useAdminToken.value = draft.useAdminToken ?? true;
  bodyText.value = typeof draft.body === 'string' ? draft.body : '';
  bodyFields.value = [];
  bodyMode.value = 'fields';
  objectError.value = false;
  if (!supportsBody.value) return;
  if (draft.bodyMode !== 'json' && Array.isArray(draft.bodyFields)) {
    bodyFields.value = draft.bodyFields.map(f => ({ key: f.key ?? '', value: f.value ?? '', type: f.type || 'string' }));
  } else if (draft.bodyMode === 'json' || bodyText.value) {
    bodyMode.value = 'json';
  }
}, { immediate: true });

function send(override = false) {
  if (active) return active.promise;
  if (hintLoading.value) return;
  const draft = getDraft();
  const { method, fullPath } = props.route;
  const result = { method, fullPath, finalUrl: builtUrl.value, ...draft,
    status: null, statusText: '', timeMs: 0, sizeBytes: 0, cancelled: false, responseBody: '', error: null };
  let request;
  try {
    request = prepareRequest(props.route, draft, props.variables, auth.accessToken);
    request.url = sameOriginApiUrl(request.url);
  } catch (error) {
    result.error = sendError.value = draftMessage(error);
    return Promise.resolve(result);
  }
  // The unattended collection runner has its own confirmation and expected-error
  // rules. Interactive tests warn before sending but may deliberately test a 400.
  if (!props.runOnly) {
    const issues = requestFieldIssues(hints.value, request);
    if (issues.length && !(override === true && fieldIssues.value.length)) {
      fieldIssues.value = issues;
      clearResponse();
      return;
    }
    fieldIssues.value = [];
  }
  sending.value = true;
  sendError.value = '';
  const task = { controller: new AbortController() };
  active = task;
  task.promise = execute(task, request, result);
  return task.promise;
}

async function execute(task, request, result) {
  const t0 = performance.now();
  const { signal } = task.controller;
  const timer = setTimeout(() => task.controller.abort('timeout'), 30000);
  try {
    const res = await consoleApiFetch(request.url, {
      method: result.method, headers: request.headers, body: request.body,
      credentials: result.useAdminToken ? 'include' : 'omit', redirect: 'error', signal,
    });
    const bytes = await res.arrayBuffer();
    if (signal.aborted || task !== active) throw new Error('aborted');
    const text = maskFileLinks(new TextDecoder().decode(bytes));
    clearResponse();
    responseSize.value = result.sizeBytes = bytes.byteLength;
    responseStatus.value = result.status = res.status;
    responseStatusText.value = result.statusText = res.statusText;
    responseTransport.value = result.transport = res.transport || '';
    responseHeaders.value = Object.fromEntries([...res.headers].map(([key,value])=>[key,maskFileLinks(value)]));
    responseText.value = responsePretty.value = text;
    if (res.headers.get('content-type')?.toLowerCase().includes('json')) {
      try { responsePretty.value = JSON.stringify(JSON.parse(text), null, 2); }
      catch { /* Non-JSON error body, retain the original. */ }
    }
    result.responseBody = responseBody.value;
  } catch {
    result.cancelled = signal.aborted && signal.reason !== 'timeout';
    result.error = t('apiCallForm.' + (result.cancelled ? 'cancelled' : signal.aborted ? 'timeout' : 'networkError'));
    if (active === task) { clearResponse(); sendError.value = result.error; }
  } finally {
    clearTimeout(timer);
    result.timeMs = Math.round(performance.now() - t0);
    if (active === task) {
      active = null;
      responseTimeMs.value = result.timeMs;
      sending.value = false;
      emit('called', result);
    }
  }
  return result;
}
function onShortcut(event) {
  if (!event.currentTarget.getClientRects().length || event.key !== 'Enter' || !(event.ctrlKey || event.metaKey) || event.isComposing || event.repeat) return;
  event.preventDefault();
  event.stopPropagation();
  send();
}
defineExpose({ getDraft, send, cancel, sending });


const statusBadgeClass = computed(() => {
  const s = responseStatus.value;
  if (s == null) return 'bg-secondary';
  if (s >= 200 && s < 300) return 'bg-success';
  if (s >= 300 && s < 400) return 'bg-info text-dark';
  if (s >= 400 && s < 500) return 'bg-warning text-dark';
  return 'bg-danger';
});
</script>

<template>
  <div v-if="!runOnly" class="api-call-form" @keydown.capture="onShortcut">
    <!-- URL 미리보기 -->
    <div class="request-bar mb-2">
      <div class="endpoint">
        <span class="badge">{{ route.method }}</span>
        <span class="font-monospace">{{ absoluteUrl || t('apiCallForm.k22') }}</span>
      </div>
      <button v-if="sending" type="button" class="btn btn-sm btn-outline-danger send-button" @click="cancel">
        <i class="bi bi-stop-circle" aria-hidden="true"></i>{{ t('common.cancel') }}
      </button>
      <button v-else type="button" class="btn btn-sm btn-primary send-button" @click="send()" :disabled="hintLoading"
              aria-keyshortcuts="Control+Enter Meta+Enter" :title="t('apiCallForm.k13') + ' (Ctrl + Enter / ⌘ + Enter)'">
        <i class="bi" :class="hintLoading ? 'bi-hourglass-split' : 'bi-send'" aria-hidden="true"></i>{{ t(hintLoading ? 'apiCallForm.checkingFields' : 'apiCallForm.k13') }}
      </button>
    </div>

    <div v-if="hints.length" class="sql-hints mb-3" data-testid="sql-parameter-hints">
      <span class="small fw-bold"><i class="bi bi-ui-checks me-1" aria-hidden="true"></i>{{ t(hasPartialUpdate ? 'apiCallForm.chooseUpdate' : 'apiCallForm.parameterHints') }}</span>
      <ul v-if="insertable.length" class="d-flex flex-wrap gap-1 mb-0 list-unstyled" aria-live="polite">
        <li v-for="hint in insertable" :key="hint.name">
          <button type="button" class="sql-hint"
                  :class="{ present: !missingHints.includes(hint), 'has-issue': issueNames.has(hint.name) }"
                  :disabled="sending || !missingHints.includes(hint)"
                  :aria-label="t(missingHints.includes(hint) ? 'apiCallForm.addField' : 'apiCallForm.includedField', {name: hint.name}) + ' · ' + requirement(hint)"
                  :data-testid="'add-sql-field-' + hint.name" @click="addMissingHints(hint)">
            <i class="bi" :class="missingHints.includes(hint) ? 'bi-plus-lg' : issueNames.has(hint.name) ? 'bi-exclamation-circle' : 'bi-check2'" aria-hidden="true"></i>
            <strong>{{ hint.name }}</strong>
            <span class="requirement" :class="{ mandatory: required(hint) }">{{ requirement(hint) }}</span>
            <span>{{ hint.type }}</span>
          </button>
        </li>
      </ul>
      <button v-if="insertable.length" type="button" class="btn btn-sm text-nowrap ms-auto"
              :class="missingHints.length ? 'btn-outline-primary' : 'text-success'"
              :disabled="!missingHints.length || sending"
              @click="addMissingHints()" data-testid="add-sql-parameters">
        <i class="bi me-1" :class="missingHints.length ? 'bi-plus-lg' : 'bi-check2'" aria-hidden="true"></i>
        {{ t(!missingHints.length ? 'apiCallForm.allPresent' : hasPartialUpdate ? 'apiCallForm.addAll' : 'apiCallForm.addMissing') }}
        <span v-if="missingHints.length">({{ missingHints.length }})</span>
      </button>
      <details v-if="hasDetails" class="rule-details small" data-testid="parameter-rules">
        <summary>{{ t('apiCallForm.inputRules') }}</summary>
        <dl class="mb-0">
          <template v-for="{ hint, source, text, rows } in details" :key="hint.name">
            <dt>{{ hint.name }} <span>{{ hint.in }}</span></dt>
            <dd>
              <span v-if="source" class="rule-source">{{ source }}</span>
              {{ requirement(hint) }}<template v-if="text"> · {{ text }}</template>
              <div v-for="row in rows" :key="row" class="small text-secondary">{{ row }}</div>
            </dd>
          </template>
        </dl>
      </details>
    </div>
    <div v-else-if="hintError" class="small text-secondary mb-2" role="status">
      {{ t('apiCallForm.hintError') }}
      <button type="button" class="btn btn-link btn-sm" @click="retryHints++">{{ t('apiCallForm.retry') }}</button>
    </div>
    <div v-if="objectError" class="alert alert-warning py-2 small" role="alert">{{ t('apiCallForm.needObject') }}</div>
    <div v-if="fieldIssues.length" class="field-review alert alert-warning py-2 small" role="alert" data-testid="field-review">
      <div>
        <strong>{{ t('apiCallForm.checkFields') }}</strong>
        <div class="d-flex flex-wrap gap-2">
          <span v-for="issue in fieldIssues" :key="issue.name || issue.reason">{{ issueText(issue) }}</span>
        </div>
      </div>
      <button type="button" class="btn btn-outline-secondary btn-sm text-nowrap" data-testid="send-anyway"
              @click="send(true)">{{ t('apiCallForm.sendAnyway') }}</button>
    </div>

    <div class="row g-3">
      <!-- 좌측: 요청 입력 -->
      <div class="col-lg-7">
        <h6 class="small text-secondary mb-2"><i class="bi bi-arrow-up-right-circle me-1"></i>{{ t('apiCallForm.k1') }}</h6>

        <!-- Path 파라미터 -->
        <div v-if="pathParamNames.length" class="mb-3">
          <label class="form-label small">{{ t('apiCallForm.k2') }}</label>
          <div v-for="n in pathParamNames" :key="n" class="input-group input-group-sm mb-1">
            <span class="input-group-text gap-2">:{{ n }} <span class="requirement mandatory">{{ t('apiCallForm.requiredField') }}</span></span>
            <input v-model="pathParams[n]" type="text" class="form-control" :placeholder="n" aria-required="true"
                   :class="{ 'is-invalid': issueNames.has(n) }" :aria-invalid="issueNames.has(n)" :aria-label="n" />
          </div>
        </div>

        <!-- Phase 37 (patch-16): POST/PUT/PATCH 에서는 Body 가 주(primary) 입력.
             Body 필드 편집기를 Query 파라미터보다 먼저 노출. -->

        <!-- Body (POST/PUT/PATCH) -->
        <div v-if="supportsBody" class="mb-3">
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-1 mb-1">
            <label class="form-label small mb-0 fw-bold">
              Body (JSON)
            </label>
            <div class="d-flex gap-1 align-items-center">
              <!-- 편집 모드 토글 -->
              <div class="btn-group btn-group-sm" role="group">
                <button type="button" class="btn btn-sm" :class="bodyMode === 'fields' ? 'btn-primary' : 'btn-outline-secondary'"
                        @click="bodyMode === 'json' && parseBodyTextToFields()" :title="t('apiCallForm.k16')">
                  <i class="bi bi-list-ul"></i>
                </button>
                <button type="button" class="btn btn-sm" :class="bodyMode === 'json' ? 'btn-primary' : 'btn-outline-secondary'"
                        @click="showJson"
                        :title="t('apiCallForm.k17')">
                  <i class="bi bi-braces"></i>
                </button>
              </div>
              <button type="button" v-if="bodyMode === 'fields'" class="btn btn-sm request-code" @click="addRequestCode" :title="t('apiCallForm.k18')" :aria-label="t('apiCallForm.k18')">
                <i class="bi bi-key" aria-hidden="true"></i><span>requestCode</span>
              </button>
              <button type="button" v-if="bodyMode === 'fields'" class="btn btn-sm btn-outline-primary" @click="addBodyField" :title="t('apiCallForm.k19')">
                <i class="bi bi-plus-lg"></i>
              </button>
              <button type="button" v-if="bodyMode === 'json'" class="btn btn-sm btn-outline-secondary" @click="parseBodyTextToFields" :title="t('apiCallForm.k20')">
                <i class="bi bi-arrow-left"></i> {{ t('apiCallForm.k4') }}
              </button>
            </div>
          </div>

          <!-- 필드 모드 -->
          <template v-if="bodyMode === 'fields'">
            <div v-if="bodyFields.length === 0 && !insertable.length" class="text-muted small mb-2 p-2 border rounded" style="background:#f8f9fa">
              <i class="bi bi-info-circle me-1"></i>
              {{ t('apiCallForm.k5') }} <i class="bi bi-plus-lg"></i> {{ t('apiCallForm.k6') }} <i class="bi bi-braces"></i> {{ t('apiCallForm.k7') }}
            </div>
            <div v-for="(f, i) in bodyFields" :key="i" class="input-group input-group-sm mb-1"
                 :class="{ 'json-row': f.type === 'json' }">
              <span v-if="hintByName.has(f.key)" class="input-group-text requirement"
                    :class="{ mandatory: required(hintByName.get(f.key)) }">{{ requirement(hintByName.get(f.key)) }}</span>
              <input v-model="f.key" type="text" class="form-control field-key" placeholder="key" />
              <select v-model="f.type" class="form-select form-select-sm field-type">
                <option value="string">string</option>
                <option value="number">number</option>
                <option value="boolean">boolean</option>
                <option value="json">json</option>
              </select>
              <input v-if="f.type === 'boolean'" type="checkbox" class="form-check-input ms-2"
                     :checked="f.value === true || f.value === 'true'"
                     :aria-required="required(hintByName.get(f.key))" :aria-label="f.key || 'value'"
                     :aria-invalid="issueNames.has(f.key)"
                     @change="f.value = $event.target.checked" />
              <textarea v-else-if="f.type === 'json'" v-model="f.value" class="form-control font-monospace json-value"
                        rows="4" spellcheck="false" placeholder="JSON"
                        :class="{ 'is-invalid': issueNames.has(f.key) }" :aria-invalid="issueNames.has(f.key)"
                        :aria-required="required(hintByName.get(f.key))" :aria-label="f.key || 'JSON'" />
              <input v-else v-model="f.value" type="text" class="form-control" placeholder="value"
                     :class="{ 'is-invalid': issueNames.has(f.key) }" :aria-invalid="issueNames.has(f.key)"
                     :aria-required="required(hintByName.get(f.key))" :aria-label="f.key || 'value'" />
              <button type="button" class="btn btn-outline-danger" @click="removeBodyField(i)" tabindex="-1">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          </template>

          <!-- JSON 모드 -->
          <div v-else>
            <CodeEditor v-model="bodyText" language="javascript" />
            <div class="form-text small">{{ t('apiCallForm.k8') }}</div>
          </div>
        </div>

        <!-- Query -->
        <div class="mb-3">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <label class="form-label small mb-0">
              {{ t('apiCallForm.k9') }}
              <span v-if="supportsBody && !hints.some(h => h.in === 'query')" class="text-muted small ms-1">{{ t('apiCallForm.k10') }}</span>
            </label>
            <div class="d-flex gap-1">
              <!-- GET/DELETE 에서만 requestCode 를 query 에 추가 (POST/PUT/PATCH 는 body 쪽 버튼 사용) -->
              <button type="button" v-if="!supportsBody" class="btn btn-sm request-code" @click="addRequestCode" :title="t('apiCallForm.k21')" :aria-label="t('apiCallForm.k21')">
                <i class="bi bi-key" aria-hidden="true"></i><span>requestCode</span>
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary" @click="addQueryParam">
                <i class="bi bi-plus-lg"></i>
              </button>
            </div>
          </div>
          <div v-for="(p, i) in queryParams" :key="i" class="input-group input-group-sm mb-1">
            <label class="input-group-text"><input type="checkbox" v-model="p.enabled" class="form-check-input mt-0"
              :aria-label="t('apiCallForm.enableQuery', {name: p.key || i + 1})" /></label>
            <span v-if="hintByName.has(p.key)" class="input-group-text requirement"
                  :class="{ mandatory: required(hintByName.get(p.key)) }">{{ requirement(hintByName.get(p.key)) }}</span>
            <input v-model="p.key" type="text" class="form-control" placeholder="key" style="max-width:200px" />
            <input v-model="p.value" type="text" class="form-control" placeholder="value"
                   :class="{ 'is-invalid': issueNames.has(p.key) }" :aria-invalid="issueNames.has(p.key)"
                   :aria-required="required(hintByName.get(p.key))" :aria-label="p.key || 'value'" />
            <button type="button" class="btn btn-outline-danger" @click="removeQueryParam(i)" tabindex="-1">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        <!-- 헤더 -->
        <div class="mb-3">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <label class="form-label small mb-0">{{ t('apiCallForm.k11') }}</label>
            <button type="button" class="btn btn-sm btn-outline-secondary" @click="addHeader">
              <i class="bi bi-plus-lg"></i>
            </button>
          </div>
          <label class="form-check small mb-2">
            <input type="checkbox" class="form-check-input me-2" v-model="useAdminToken" />
            {{ t('apiCallForm.k12') }}
          </label>
          <div v-for="(p, i) in headers" :key="i" class="input-group input-group-sm mb-1">
            <label class="input-group-text"><input type="checkbox" v-model="p.enabled" class="form-check-input mt-0"
              :aria-label="t('apiCallForm.enableHeader', {name: p.key || i + 1})" /></label>
            <input v-model="p.key" type="text" class="form-control" placeholder="header name" style="max-width:200px" />
            <input v-model="p.value" type="text" class="form-control" placeholder="value" />
            <button type="button" class="btn btn-outline-danger" @click="removeHeader(i)" tabindex="-1">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

      </div>

      <!-- 우측: 응답 (보내는 동안에는 흐려질 뿐 사라지지 않는다 — 높이가 흔들리지 않게) -->
      <div class="resp-pane col-lg-5" :class="{ 'resp-busy': sending }">
        <h6 class="small text-secondary mb-2"><i class="bi bi-arrow-down-left-circle me-1"></i>{{ t('apiCallForm.k14') }}</h6>

        <div v-if="sendError" class="alert alert-danger small">{{ sendError }}</div>
        <div v-if="invalidFields.length" class="alert alert-danger small py-2 text-break" role="alert" data-testid="response-fields">
          <strong>{{ t('apiCallForm.serverFields') }}</strong> {{ invalidFields.join(', ') }}
        </div>

        <div v-if="responseStatus !== null" class="mb-2 d-flex align-items-center gap-2">
          <span class="badge" :class="statusBadgeClass">{{ responseStatus }} {{ responseStatusText }}</span>
          <span v-if="responseTransport" class="badge text-bg-primary">{{ responseTransport }}</span>
          <span class="small text-secondary">{{ responseTimeMs }}ms</span>
          <span class="small text-secondary">{{ responseSize.toLocaleString() }} B</span>
        </div>
        <div v-else-if="!sendError" class="text-secondary small text-center py-4 border rounded">
          {{ t('apiCallForm.k15') }}
        </div>

        <div v-if="responseBody" class="mb-3">
          <div class="d-flex flex-wrap align-items-center gap-1 mb-2">
            <span class="small me-auto">Body</span>
            <button v-if="responsePretty !== responseText" type="button" class="btn btn-sm btn-outline-secondary"
                    :aria-pressed="formatted" @click="formatted = !formatted">
              {{ t(formatted ? 'apiCallForm.raw' : 'apiCallForm.format') }}
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary" @click="copyResponse"
                    :title="t('apiCallForm.copy')" :aria-label="t('apiCallForm.copy')">
              <i class="bi bi-copy" aria-hidden="true"></i>
            </button>
          </div>
          <div v-if="copyState" role="status" class="small mb-1">{{ t('apiCallForm.' + copyState) }}</div>
          <div class="input-group input-group-sm mb-2">
            <input type="search" class="form-control" v-model="responseSearch" :placeholder="t('apiCallForm.search')"
                   :aria-label="t('apiCallForm.search')" @keydown.enter.prevent="selectMatch($event.shiftKey ? -1 : 1)" />
            <span v-if="responseSearch" class="input-group-text" aria-live="polite">{{ matches.length ? searchIndex + 1 : 0 }}/{{ matches.length }}</span>
            <button v-for="step in [-1,1]" :key="step" type="button" class="btn btn-outline-secondary"
                    :disabled="!matches.length" :aria-label="t(step === -1 ? 'apiCallForm.prev' : 'apiCallForm.next')"
                    @click="selectMatch(step)">
              <i :class="step === -1 ? 'bi bi-chevron-up' : 'bi bi-chevron-down'" aria-hidden="true"></i>
            </button>
          </div>
          <CodeEditor ref="responseEditor" :model-value="responseBody" language="javascript" :readonly="true" />
        </div>

        <details v-if="Object.keys(responseHeaders).length" class="small">
          <summary class="text-secondary">{{ t('designer.api_respHeaders') }} ({{ Object.keys(responseHeaders).length }})</summary>
          <div class="mt-2 p-2 rounded font-monospace" style="background:#f6f7f9; font-size:11px">
            <div v-for="(v, k) in responseHeaders" :key="k">
              <strong>{{ k }}</strong>: {{ v }}
            </div>
          </div>
        </details>
      </div>
    </div>
  </div>
</template>

<style scoped>
.api-call-form { container: api-form / inline-size; min-width: 0; }
.request-bar, .endpoint, .send-button, .request-code {
  display: flex;
  align-items: center;
  gap: .45rem;
}
.endpoint {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 38px;
  padding: .45rem .6rem;
  border-radius: .5rem;
  background: #192841;
  color: #f1f6ff;
  font-size: .83rem;
  overflow-wrap: anywhere;
}
.endpoint .badge {
  background: #364c71;
  color: #f4f8ff;
  font-size: .73rem;
}
.send-button { flex: 0 0 auto; justify-content: center; min-width: 82px; min-height: 38px; font-weight: 600; }
.request-code { gap: .22rem; color: var(--bs-secondary-color); font-size: .75rem; padding: .2rem .4rem; }
.request-code:hover { background: var(--bs-tertiary-bg); color: var(--bs-emphasis-color); }
.request-code i { font-size: .93rem; }
.api-call-form .input-group .form-select.field-type {
  flex: 0 0 102px;
  width: 102px;
  padding-inline: 8px 28px;
}
.api-call-form .input-group:not(.json-row) .field-key { max-width: 180px; }
.api-call-form .json-row .json-value {
  order: 1;
  flex-basis: 100%;
  resize: vertical;
  margin: .15rem 0 .35rem;
  border-radius: .35rem;
}
.api-call-form .json-row .json-value + button { border-top-right-radius: .3rem; border-bottom-right-radius: .3rem; }
.sql-hints {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .4rem .7rem;
  padding: .45rem .65rem;
  background: color-mix(in srgb, var(--bs-primary-bg-subtle) 45%, var(--bs-body-bg));
  border: 1px solid var(--bs-primary-border-subtle);
  color: var(--bs-primary-text-emphasis);
  border-radius: .65rem;
}
.sql-hints ul { flex: 1 1 285px; min-width: 0; }
.sql-hints .btn:disabled { opacity: 1; }
.rule-details { flex: 1 1 100%; min-width: 0; order: 2; }
.rule-details summary { width: fit-content; font-weight: 600; cursor: pointer; }
.rule-details dl {
  display: grid;
  grid-template-columns: minmax(5rem, 28%) minmax(0, 1fr);
  gap: .3rem .75rem;
  margin-top: .4rem;
  padding: .6rem;
  border-radius: .4rem;
  background: var(--bs-body-bg);
  color: var(--bs-body-color);
  overflow-wrap: anywhere;
}
.rule-details dt span { font-size: .75rem; font-weight: 400; color: var(--bs-secondary-color); }
.rule-details dd { margin: 0; }
.rule-source {
  font-weight: 600;
  font-size: .74rem;
  padding: .1rem .35rem;
  border-radius: .3rem;
  background: var(--bs-primary-bg-subtle);
  color: var(--bs-primary-text-emphasis);
}
.sql-hint {
  display: inline-flex;
  align-items: baseline;
  gap: .35rem;
  padding: .2rem .5rem;
  border-radius: .35rem;
  background: var(--bs-body-bg);
  font-size: .8rem;
  overflow-wrap: anywhere;
}
.sql-hint span { color: var(--bs-secondary-color); font-size: .74rem; }
button.sql-hint {
  color: var(--bs-primary-text-emphasis);
  border: 1px solid var(--bs-primary-border-subtle);
  min-height: 32px;
  align-items: center;
}
button.sql-hint:enabled:hover, button.sql-hint:focus-visible {
  background: var(--bs-primary-bg-subtle);
  border-color: var(--bs-primary);
}
.sql-hint.present { color: var(--bs-success-text-emphasis); }
.sql-hint:disabled { opacity: 1; }
.sql-hint.has-issue { border-color: var(--bs-danger); color: var(--bs-danger-text-emphasis); }
.api-call-form .requirement { white-space: nowrap; font-size: .73rem; }
.sql-hint .requirement { padding: .06rem .28rem; border-radius: .3rem; background: var(--bs-tertiary-bg); }
.api-call-form .requirement.mandatory {
  color: var(--bs-danger-text-emphasis);
  background: var(--bs-danger-bg-subtle);
  font-weight: 700;
}
.field-review { display: flex; align-items: center; justify-content: space-between; gap: .5rem; flex-wrap: wrap; overflow-wrap: anywhere; }
@container api-form (max-width: 715px) {
  .sql-hints ul { flex-basis: 100%; order: 1; }
  .request-code span { display: none; }
}
@container api-form (max-width: 604px) {
  .api-call-form > .row > * { width: 100%; }
  .resp-pane { border-top: 1px solid var(--bs-border-color); padding-block-start: .8rem; }
}
@container api-form (max-width: 380px) {
  .send-button { min-width: 62px; }
  .send-button i { display: none; }
}
/* 응답 칸은 보내는 동안에도 자리를 지킨다 — 사라졌다 나타나면 대화상자가 깜박인다 */
.resp-pane { min-height: 220px; transition: opacity .15s ease; }
.resp-busy { opacity: .45; }
</style>
