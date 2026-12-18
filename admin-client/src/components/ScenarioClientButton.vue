<script setup>
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import BaseModal from './BaseModal.vue';
import { locale } from '../composables/useI18n.js';
import { useUiFlagsStore } from '../stores/uiFlags.js';
import http, { getSessionVersion } from '../api/http.js';
import { getScenario } from '../utils/scenarioStore.js';
import { generateScenarioClient } from '../generator/scenarios/generateScenarioClient.js';
import { ScenarioExportError } from '../generator/scenarios/contract.js';

const props = defineProps({
  scenario: Object,
  scenarioId: String,
  catalog: Array,
  compact: Boolean,
  disabled: Boolean,
});
const tr = (ko,en) => locale.value === 'ko' ? ko : en;
const ui = useUiFlagsStore();
const open = ref(false);
const framework = ref('vue');
const protocol = ref('http');
const files = shallowRef([]);
const chosen = ref('src/run.js');
const loading = ref(false);
const downloading = ref(false);
const error = ref('');
const copied = ref('');
const plan = shallowRef(null);
const canSocket = computed(() => ui.enterpriseActive);
const label = computed(() => tr('클라이언트 코드','Client code'));
const preview = computed(() => files.value.find(f=>f.path === chosen.value));
const canDownload = computed(() => !loading.value && !downloading.value && !!files.value.length && !error.value);
let request = null;
let sequence = 0;
let current = null;
let routes = [];
let session;

function message(e) {
  const step = tr('단계 ','Step ') + e.step + ' · ';
  if (e instanceof ScenarioExportError) {
    const messages = {
      empty: tr('업무 API 단계를 하나 이상 추가하세요.','Add at least one business API step.'),
      route: step + tr('등록된 업무 API를 선택하고 쿼리는 별도 입력란에 적어 주세요.',
                       'Choose a registered business route. Enter query parameters separately.'),
      status: step + tr('기대 상태에 200, 2xx 같은 값을 사용하세요.', 'Use a status like 200 or 2xx.'),
      json: step + tr('요청 본문의 JSON 형식을 확인하세요.', 'Check the JSON request body.'),
      key: step + tr('필드 이름과 추출·검증 경로를 확인하세요.', 'Check field names, extraction and assertion paths.'),
      unavailable: tr('전송 방식 또는 사용 권한이 바뀌었습니다. 창을 다시 열어 주세요.',
                      'The edition or permissions changed. Reopen this dialog.'),
    };
    if (messages[e.code]) return messages[e.code];
  }
  return tr('코드를 만들 수 없습니다. 로그인과 서버 연결을 확인하세요.',
            'Check your login and server connection before retrying.');
}

function reset() {
  sequence++;
  request?.abort();
  request = null;
  files.value = [];
  copied.value = error.value = '';
  loading.value = downloading.value = false;
  plan.value = null;
}

function close() {
  open.value = false;
  reset();
  current = null;
  routes = [];
}
onBeforeUnmount(close);
watch(canSocket, allowed => {
  if (!allowed && protocol.value === 'bxp') {
    protocol.value = 'http';
    if (open.value) refresh();
  }
},{ flush:'sync' });

async function start() {
  close();
  session = getSessionVersion();
  open.value = true;
  loading.value = true;
  const id = ++sequence;
  try {
    const [scenario, catalog] = await Promise.all([
      props.scenario || getScenario(props.scenarioId),
      props.catalog || http.get('/api/admin/routes').then(({data}) =>
        data.data.filter(c=>!c.isAdmin).flatMap(c=>c.routes)),
    ]);
    if (sequence !== id) return;
    if (!scenario || session !== getSessionVersion()) throw new ScenarioExportError('unavailable');
    current = scenario;
    routes = catalog;
    framework.value = scenario.config?.clientFramework === 'react' ? 'react' : 'vue';
    protocol.value = canSocket.value && scenario.config?.apiTransport === 'bxp' ? 'bxp' : 'http';
    chosen.value = 'src/run.js';
    await refresh();
  } catch (e) {
    if (sequence === id) { error.value = message(e); loading.value = false; }
  }
}

// Do not attach the SDK or generated code to a persisted scenario.
async function refresh() {
  reset();
  const id = sequence;
  loading.value = true;
  const socket = protocol.value === 'bxp';
  try {
    if (!current || session !== getSessionVersion()) throw new ScenarioExportError('unavailable');
    let sdk;
    if (socket) {
      if (!canSocket.value) throw new ScenarioExportError('unavailable');
      request = new AbortController();
      const response = await http.get('/api/admin/screen-wizard/bxp-sdk', {signal:request.signal, timeout:12000});
      if (id !== sequence) return;
      if (session !== getSessionVersion() || !canSocket.value) throw new ScenarioExportError('unavailable');
      sdk = response.data.data;
    }
    const config = {clientFramework:framework.value, apiTransport:protocol.value};
    const list = generateScenarioClient({scenario:current, routes, config, enterprise:canSocket.value, bxpSdk:sdk}, locale.value);
    plan.value = JSON.parse(list.find(f=>f.path==='src/steps.json').content);
    files.value = list;
    if (!preview.value) chosen.value = 'src/run.js';
  } catch (e) {
    if (sequence === id) error.value = message(e);
  } finally {
    if (sequence === id) loading.value = false;
  }
}

async function download() {
  if (!canDownload.value) return;
  const id = sequence;
  downloading.value = true;
  try {
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    for (const file of files.value) zip.file(file.path,file.content);
    const blob = await zip.generateAsync({type:'blob',compression:'DEFLATE'});
    if (protocol.value === 'bxp') await ui.load();
    if (id !== sequence) return;
    if (session !== getSessionVersion() || (protocol.value === 'bxp' && !canSocket.value)) {
      throw new ScenarioExportError('unavailable');
    }
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = 'aidot-scenario-' + framework.value + '-' + protocol.value + '.zip';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
  } catch (e) {
    if (id === sequence) error.value = message(e);
  } finally {
    if (id === sequence) downloading.value = false;
  }
}

async function copy() {
  if (!preview.value || session !== getSessionVersion()) return;
  try {
    await navigator.clipboard.writeText(preview.value.content);
    copied.value = tr('복사됨','Copied');
  } catch { copied.value = tr('복사할 수 없음','Copy unavailable'); }
}
</script>

<template>
  <button type="button" class="btn btn-sm btn-outline-primary text-nowrap" :class="{'me-1':compact}" data-testid="scenario-client"
          :aria-label="label" :title="label" :disabled="disabled" @click="start">
    <i class="bi bi-code-slash" aria-hidden="true"></i><span v-if="!compact" class="ms-1">{{ label }}</span>
  </button>
  <BaseModal :open="open" :title="label" icon="bi-code-slash" size="lg" @close="close">
    <div class="client-config">
      <label>{{ tr('프레임워크','Framework') }}
        <select v-model="framework" :disabled="loading || downloading || !current"
                class="form-select form-select-sm" data-testid="scenario-framework" @change="refresh">
          <option value="vue">Vue 3</option><option value="react">React</option>
        </select>
      </label>
      <label>{{ tr('전송 방식','Transport') }}
        <select v-model="protocol" :disabled="!canSocket || loading || downloading || !current"
                class="form-select form-select-sm" data-testid="scenario-transport" @change="refresh">
          <option value="http">HTTP / HTTPS</option>
          <option v-if="canSocket" value="bxp">BXP · Enterprise</option>
        </select>
      </label>
    </div>
    <p v-if="loading" role="status" class="my-3">{{ tr('코드를 준비하고 있습니다.','Preparing files…') }}</p>
    <div v-else-if="error" role="alert" class="alert alert-warning mt-3 mb-0">{{ error }}</div>
    <template v-else-if="plan">
      <div class="client-note" role="status">
        <strong>{{ tr('요청','Requests') }} {{ plan.steps.length }} · {{ tr('실행 시 입력','Runtime inputs') }} {{ plan.inputs.length }}</strong>
        <span>{{ tr('입력값과 인증 정보를 제외하고 코드만 내보냅니다.',
                   'The download excludes input values and credentials.') }}</span>
      </div>
      <div class="client-select">
        <select v-model="chosen" :aria-label="tr('미리 볼 파일','Preview file')" @change="copied=''"
                class="form-select form-select-sm">
          <option v-for="item in files" :key="item.path" :value="item.path">{{ item.path }}</option>
        </select>
        <button type="button" class="btn btn-sm btn-outline-secondary text-nowrap" @click="copy">
          <i class="bi bi-copy me-1" aria-hidden="true"></i>{{ copied || tr('코드 복사','Copy') }}
        </button>
      </div>
      <pre class="client-code" tabindex="0"><code>{{ preview?.content }}</code></pre>
      <div class="client-guide">
        {{ tr('압축을 푼 뒤 .env에서 시험 서버 주소를 확인하세요.','Extract the ZIP and check the test server in .env.') }}
        <code>npm install</code> → <code>npm run dev</code>
      </div>
    </template>
    <template #footer>
      <button type="button" class="btn btn-sm btn-outline-secondary" @click="close">{{ tr('닫기','Close') }}</button>
      <button type="button" class="btn btn-sm btn-primary" :disabled="!canDownload" @click="download" data-testid="scenario-zip">
        <i class="bi bi-download me-1" aria-hidden="true"></i>{{ tr('프로젝트 ZIP','Project ZIP') }}
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.client-config,.client-select,.client-note { display:flex; gap:12px; align-items:center; }
.client-config { flex-wrap:wrap; }
.client-config label { flex:1 1 160px; font-size:13px; font-weight:600; }
.client-config select { margin-top:6px; }
.client-select select { min-width:0; }
.client-note { margin:14px 0; padding:10px 12px; border-radius:8px; background:#ecf4ff; color:#184982; font-size:13px; flex-wrap:wrap; }
.client-code { margin:8px 0 12px; padding:14px; border-radius:9px; max-height:min(36vh,360px); background:#15233b; color:#e6f0ff; font-size:13px; }
.client-guide { font-size:13px; line-height:1.8; }
.client-guide code { white-space:nowrap; }
</style>

