<script setup>
import {computed, defineAsyncComponent, onBeforeUnmount, ref, shallowRef} from 'vue';
import {useI18n} from '../composables/useI18n';
import http, {getSessionVersion} from '../api/http';

// Use the designer's own preview, but fetch the saved project only on an explicit preview click.
const WholeAppPreview = defineAsyncComponent(() => import('./screen-designer/WholeAppPreview.vue').then(m => m.default));
const props = defineProps({task:{type:Object,required:true}});
const { t } = useI18n();
const api = computed(() => props.task.apiResult);
const screen = computed(() => props.task.screen);
const savedId = computed(() => {
  const id = Number(screen.value?.projectId);
  return props.task.status === 'done' && Number.isSafeInteger(id) && id > 0 ? id : null;
});
const editor = computed(() => {
  const id = screen.value?.screenId;
  if (!savedId.value) return null;
  if (typeof id === 'string' && /^[a-zA-Z0-9_-]+$/.test(id)) {
    return {name:'screen-studio', params:{id:savedId.value, screenId:id}};
  }
  return projectTab('screens');
});
const projectTab = tab => ({name:'screen-project-edit', params:{id:savedId.value}, query:{tab}});
const prettyBody = computed(() => {
  const body = api.value?.body;
  if (body === undefined || body === '') return t('aiStudio.emptyBody');
  if (typeof body !== 'string') return JSON.stringify(body, null, 2);
  try { return JSON.stringify(JSON.parse(body), null, 2); } catch { return body; }
});
const partial = computed(() => api.value?.truncated || api.value?.jsonTruncated);
const dialog = ref(), mode = ref(''), project = shallowRef(null), failed = ref(false);
const caption = computed(() => mode.value === 'preview' ? t('aiStudio.screenPreview') : t('aiStudio.apiResponse'));
let request;
function clear() {
  request?.abort();
  request = undefined;
  project.value = null;
  failed.value = false;
  mode.value = '';
}
onBeforeUnmount(clear);
async function openPanel(kind) {
  if (dialog.value.open) return;
  mode.value = kind;
  dialog.value.showModal();
  if (kind !== 'preview' || !savedId.value) return;
  const controller = request = new AbortController();
  const version = getSessionVersion();
  try {
    const response = await http.get('/api/admin/screen-projects/' + savedId.value, {signal:controller.signal});
    if (controller.signal.aborted) return;
    const saved = response.data?.data;
    if (version !== getSessionVersion() || !Array.isArray(saved?.screens)) {
      failed.value = true;
      return;
    }
    project.value = saved;
  } catch {
    if (!controller.signal.aborted) failed.value = true;
  }
}
</script>

<template>
  <section v-if="api" class="output">
    <header>
      <strong>{{t('aiStudio.apiResponse')}}</strong>
      <span class="status" :class="{failure:!(api.statusCode>=200 && api.statusCode<300)}">HTTP {{api.statusCode}}</span>
      <span v-if="api.elapsedMs != null" class="muted">{{api.elapsedMs}} ms</span>
      <button @click="openPanel('body')"><i class="bi bi-arrows-angle-expand"></i> {{t('aiStudio.expand')}}</button>
    </header>
    <code>{{api.method}} {{api.path}}</code>
    <pre>{{prettyBody}}</pre>
    <p v-if="partial" class="partial">{{t('aiStudio.partialResponse')}}</p>
  </section>
  <section v-if="screen" class="output">
    <header>
      <strong><i class="bi bi-window"></i> {{screen.name}}</strong>
      <span class="muted">{{screen.framework==='react'?'React':'Vue 3'}}</span>
      <button v-if="savedId" @click="openPanel('preview')">
        <i class="bi bi-display"></i> {{t('aiStudio.preview')}}
      </button>
    </header>
    <div v-if="screen.path">{{t('aiStudio.screenPath')}} &nbsp;<code>{{screen.path}}</code></div>
    <div v-if="screen.route">{{t('aiStudio.screenApi')}} &nbsp;<code>{{screen.route}}</code></div>
    <div v-if="screen.widgets?.length">{{t('aiStudio.widgets')}} &nbsp;{{screen.widgets.map(x=>x.title || x.kind).join(' · ')}}</div>
    <div v-if="screen.columns?.length">{{t('aiStudio.screenColumns')}} &nbsp;{{screen.columns.join(', ')}}</div>
    <nav v-if="savedId" :aria-label="t('aiStudio.designer')">
      <RouterLink :to="editor" target="_blank" rel="noopener">{{t('aiStudio.editScreen')}} <i class="bi bi-box-arrow-up-right"></i></RouterLink>
      <RouterLink :to="projectTab('export')" target="_blank" rel="noopener">{{t('aiStudio.exportCode')}} <i class="bi bi-box-arrow-up-right"></i></RouterLink>
    </nav>
    <p v-if="savedId" class="muted">{{t('aiStudio.previewHelp')}}</p>
  </section>

  <dialog ref="dialog" @close="clear" :aria-label="caption" :class="{preview:mode==='preview'}">
    <header>
      <strong>{{caption}}</strong>
      <RouterLink v-if="mode==='preview' && savedId" :to="projectTab('preview')" target="_blank" rel="noopener">
        {{t('aiStudio.newTab')}} <i class="bi bi-box-arrow-up-right"></i>
      </RouterLink>
      <button @click="dialog.close()"><i class="bi bi-x-lg"></i> {{t('aiStudio.close')}}</button>
    </header>
    <template v-if="mode==='body' && api">
      <code>{{api.method}} {{api.path}} · HTTP {{api.statusCode}}</code>
      <p v-if="partial" class="partial">{{t('aiStudio.partialResponse')}}</p>
      <pre>{{prettyBody}}</pre>
    </template>
    <template v-else-if="mode==='preview'">
      <p v-if="failed" role="alert">{{t('aiStudio.previewError')}}</p>
      <WholeAppPreview v-else-if="project" :project="project"/>
      <p v-else role="status">{{t('aiStudio.loadingScreen')}}</p>
    </template>
  </dialog>
</template>

<style scoped>
.output {border-block:1px solid var(--bs-border-color); padding:12px 0; margin-top:12px}
header, nav {display:flex; align-items:center; flex-wrap:wrap; gap:6px 14px; margin-bottom:8px}
nav {margin:10px 0 0}
header strong {font-size:15px}
.status {color:var(--bs-success-text-emphasis); font-weight:700}
.failure {color:var(--bs-danger-text-emphasis)}
.muted {color:var(--bs-secondary-color); font-size:13px}
.partial {color:var(--bs-warning-text-emphasis)}
p {margin:6px 0 0}
a, button {color:var(--bs-primary-text-emphasis); font-weight:600; font-size:13px}
button {margin-left:auto; padding:6px 11px; border:1px solid var(--bs-border-color); border-radius:8px; background:var(--bs-body-bg)}
button:hover {background:var(--bs-tertiary-bg)}
pre, code {font:13px/1.6 'JetBrains Mono',monospace; white-space:pre-wrap; overflow-wrap:anywhere; color:inherit}
pre {margin:8px 0 0; padding:12px 16px; border-radius:9px; background:var(--bs-tertiary-bg); overflow:auto; max-height:265px}
dialog {position:fixed; margin:auto; padding:18px; width:min(92vw,900px); max-height:90dvh; font-size:14px; color:var(--bs-body-color);
  border:1px solid var(--bs-border-color); border-radius:16px; background:var(--bs-body-bg)}
dialog::backdrop {background:#0b183483}
dialog.preview {width:min(96vw,1450px)}
dialog :deep(.whole-app-preview) {height:calc(90dvh - 94px); min-height:360px}
dialog pre {font-size:14px; max-height:calc(90dvh - 162px)}
</style>
