<script setup>
import {computed} from 'vue';
import {useRouter} from 'vue-router';
import {useUiFlagsStore} from '../stores/uiFlags';
import {useI18n} from '../composables/useI18n';
import AiStudioOutput from './AiStudioOutput.vue';

const props = defineProps({
  task: {type: Object, required: true},
  current: Boolean,
  hasDraft: Boolean,
});
defineEmits(['apply', 'cancel', 'settings', 'choose']);
const { t } = useI18n();
const router=useRouter(), flags=useUiFlagsStore();
// Never bind a caller-supplied href, name with parameters or query object.
const pages=new Set(['home','ai-studio','dashboard','monitoring','controllers','services','sqls',
  'api-tester','access-stats','logFiles','logs','trace','users','api-users','scenarios','openapi','screen-projects','security']);
const enterprisePages={
  'integration-assistant':'mciLabEnabled','mci-controller-new':'mciGeneratorEnabled',
  'mci-templates':'mciGeneratorEnabled','mci-abbreviations':'mciGeneratorEnabled',
  'ha':'haEnabled','backup':'backupEnabled','secure-columns':'secureColumnsEnabled',
  'remote-support':'remoteSupportEnabled','security-review':'enterpriseActive',
};
const settingsTabs=new Set(['account','display','features','license','workspace','https','server']);
const target=computed(()=>{
  const {link,status}=props.task;
  if(status!=='done'||!link||typeof link!=='object'||Object.keys(link).length!==1)return null;
  if(settingsTabs.has(link.settings))return {settings:link.settings};
  const name=link.route;
  if(typeof name!=='string'||!router.hasRoute(name))return null;
  if(pages.has(name)||(flags.enterpriseActive && Object.hasOwn(enterprisePages,name) && flags[enterprisePages[name]]))
    return {name};
  return null;
});
const state = computed(() => ({
  ready: props.current ? t('aiStudio.review') : t('aiStudio.prior'),
  needs_input: t('aiStudio.needsInput'),
  done: t('aiStudio.done'),
  cancelled: t('aiStudio.cancelled'),
  error: t('aiStudio.error'),
})[props.task.status]);
const testing = computed(() => props.task.tools?.includes('api_test'));
const inspection = computed(() => props.task.tools?.length === 1 && props.task.tools[0] === 'db' && props.task.status === 'done' && !props.task.operations?.length);
const columns = computed(() => [...new Set((props.task.rows ?? []).flatMap(row => Object.keys(row)))]);
const choices = computed(() => {
  const {action, status, rows} = props.task;
  if (action !== 'context.choose' || status !== 'needs_input' || !Array.isArray(rows) || !rows.length) return null;
  const items = rows.map(row => ({
    number: String(row?.No ?? row?.번호),
    target: row?.Target ?? row?.대상,
    question: row?.Question ?? row?.확인할내용,
  }));
  return items.every(({number, target, question}, i) => number === String(i + 1) &&
    typeof target === 'string' && target.trim() && typeof question === 'string' && question.trim()) ? items : null;
});
const isSchema = computed(() => ['name','type','required'].every(key => columns.value.includes(key)));
const columnName = key => ({
  name:t('aiStudio.column'), type:t('aiStudio.type'), required:t('aiStudio.requiredStatus'), table:t('aiStudio.tableName'),
})[key] || key;
function displayValue(row, column) {
  if (!Object.hasOwn(row, column)) return '—';
  const value = row[column];
  if (value === null) return 'NULL';
  return typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
}
function changeLabel(change) {
  switch (change) {
    case 'create': return t('aiStudio.create');
    case 'update': return t('aiStudio.update');
    case 'reuse':
    case 'unchanged': return t('aiStudio.unchanged');
    default: return change;
  }
}
</script>

<template>
  <section class="task" :class="task.status">
    <div class="heading">
      <span>{{state}}</span>
      <h3>{{task.title}}</h3>
    </div>
    <p v-if="task.message">{{task.message}}</p>
    <button v-if="target?.settings" type="button" class="open-view" @click="$emit('settings',target.settings)">
      <i class="bi bi-sliders"></i> {{t('aiStudio.actionSettings')}}
    </button>
    <RouterLink v-else-if="target?.name" class="open-view" :to="target" target="_blank" rel="noopener noreferrer">
      {{t('aiStudio.actionView')}} <i class="bi bi-box-arrow-up-right"></i>
    </RouterLink>
    <details v-if="task.operations?.length || task.files?.length || task.table || task.routes?.length || task.diffs?.length"
             :open="task.status==='ready' || inspection">
      <summary>{{t('aiStudio.actions')}}</summary>
    <dl>
      <template v-if="task.table">
        <dt>{{t('aiStudio.table')}}</dt>
        <dd>{{[task.schema, task.table].filter(Boolean).join('.')}}</dd>
      </template>
      <template v-if="task.fields?.length && !inspection">
        <dt>{{t('aiStudio.fields')}}</dt>
        <dd class="fields">
          <span v-for="field in task.fields" :key="field.name">
            {{field.name}} <small>{{field.type}}{{field.length ? '(' + field.length + ')' : ''}}</small>
            <small v-if="field.required">{{t('aiStudio.required')}}</small>
          </span>
        </dd>
      </template>
      <template v-if="task.operations?.length">
        <dt>{{t('aiStudio.actions')}}</dt>
        <dd><div v-for="(operation,i) in task.operations" :key="i">{{operation}}</div></dd>
      </template>
      <template v-if="task.access && !inspection">
        <dt>{{t('aiStudio.access')}}</dt>
        <dd :class="{caution:task.access==='public'}">
          {{task.access==='public' ? t('aiStudio.publicAccess') : t('aiStudio.authAccess')}}
        </dd>
      </template>
      <template v-if="task.routes?.length">
        <dt>{{t('aiStudio.routes')}}</dt>
        <dd>
          <div v-for="(route,i) in task.routes" :key="i" class="path">
            <b>{{route.method}}</b><code>{{route.path}}</code>
          </div>
        </dd>
      </template>
      <template v-if="task.files?.length">
        <dt>{{t('aiStudio.files')}}</dt>
        <dd>
          <div v-for="(file,i) in task.files" :key="i" class="path">
            <span v-if="file.change">{{changeLabel(file.change)}}</span><code>{{file.path}}</code>
          </div>
        </dd>
      </template>
      <template v-if="task.verification?.rows != null && !inspection">
        <dt>{{t('aiStudio.verification')}}</dt>
        <dd><i class="bi bi-check2-circle"></i> {{t('aiStudio.rowCount', {count:task.verification.rows})}}</dd>
      </template>
    </dl>
    <div v-for="(diff,k) in task.diffs" :key="k" class="diff">
      <code>{{diff.path}}{{diff.startLine?' · L'+diff.startLine:''}}</code>
      <div><small>− {{t('aiStudio.before')}}</small><pre>{{diff.before}}</pre></div>
      <div><small>+ {{t('aiStudio.after')}}</small><pre>{{diff.after}}</pre></div>
    </div>
    </details>
    <details v-if="task.requestExample" :open="testing && current">
      <summary>{{testing ? t('aiStudio.requestBody') : t('aiStudio.requestExample')}}</summary>
      <pre>{{JSON.stringify(task.requestExample, null, 2)}}</pre>
    </details>
    <AiStudioOutput v-if="task.apiResult || task.screen" :task="task"/>
    <div v-if="choices" class="choice-list" role="group" :aria-label="task.title">
      <button v-for="choice in choices" :key="choice.number" type="button" class="choice"
              :disabled="!current || hasDraft" @click="$emit('choose',choice.number)">
        <span class="choice-number">{{choice.number}}</span>
        <span class="choice-text">
          <b>{{choice.target}}</b>
          <span>{{choice.question}}</span>
        </span>
        <i class="bi bi-chevron-right" aria-hidden="true"></i>
      </button>
    </div>
    <div v-else-if="task.rows" class="results">
      <strong>{{isSchema ? t('aiStudio.columns') : t('aiStudio.rowCount', {count:task.rows.length})}}</strong>
      <div v-if="columns.length" class="scroll" tabindex="0" role="region" :aria-label="t('aiStudio.queryResults')">
        <table>
          <thead><tr><th v-for="col in columns" :key="col" scope="col">{{columnName(col)}}</th></tr></thead>
          <tbody>
            <tr v-for="(row,index) in task.rows" :key="index">
              <td v-for="col in columns" :key="col">{{displayValue(row,col)}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <p v-for="(warning,i) in task.warnings" :key="i" class="caution"><i class="bi bi-exclamation-triangle"></i> {{warning}}</p>
    <p v-if="current && testing && task.status==='ready'" class="caution">
      {{t('aiStudio.approvalWarning')}}
    </p>
    <footer v-if="current && !task.workflow">
      <span v-if="hasDraft">{{t('aiStudio.draftHint')}}</span>
      <span v-else-if="task.status==='ready'">{{t('aiStudio.editHint')}}</span>
      <span v-else-if="!choices">{{t('aiStudio.detailsHint')}}</span>
      <button :disabled="hasDraft" @click="$emit('cancel')">{{t('aiStudio.cancel')}}</button>
      <button v-if="task.status==='ready'" class="apply" :disabled="hasDraft" @click="$emit('apply')">
        <i class="bi bi-check-lg"></i> {{t('aiStudio.apply')}}
      </button>
    </footer>
  </section>
</template>

<style scoped>
.task {--accent:var(--bs-primary); margin-top:8px; line-height:1.6; font-size:14px; overflow-wrap:anywhere}
.done {--accent:var(--bs-success-text-emphasis)}
.open-view {display:inline-flex;align-items:center;gap:7px;margin-top:10px;padding:7px 12px;border:1px solid var(--bs-border-color);
  border-radius:10px;background:var(--bs-primary-bg-subtle);color:var(--bs-primary-text-emphasis);font:inherit;font-weight:600;text-decoration:none}
.open-view:hover {background:var(--bs-secondary-bg)}
.cancelled {--accent:var(--bs-secondary-color)}
.error {--accent:var(--bs-danger-text-emphasis)}
.heading, footer, .fields, .path {display:flex; gap:8px; align-items:center}
.heading, .fields, footer {flex-wrap:wrap}
.heading span {font-weight:650; font-size:13px; color:var(--accent); background:color-mix(in srgb, var(--accent) 9%, transparent); padding:3px 9px; border-radius:7px}
h3 {font-size:17px; font-weight:700; margin:0; line-height:1.5; letter-spacing:-.025em}
p {white-space:pre-wrap; margin:9px 0 0}
dl {display:grid; grid-template-columns:auto minmax(0,1fr); gap:8px 18px; margin:0}
dl:not(:empty), .results {margin-top:14px}
dt {font-weight:550; color:var(--bs-secondary-color)}
dd {margin:0}
.fields {gap:4px 18px}
.fields small {margin-left:3px; color:var(--bs-secondary-color)}
.path {align-items:baseline}
.path b, .path span {color:var(--bs-secondary-color); min-width:52px; font-size:12px; flex-shrink:0}
.path b {color:var(--bs-primary-text-emphasis)}
code {color:inherit; font-size:13px; font-family:'JetBrains Mono',monospace; white-space:pre-wrap}
details {margin-top:12px}
summary {font-weight:600; color:var(--bs-primary-text-emphasis)}
pre {padding:12px; background:var(--bs-tertiary-bg); border-radius:10px; margin:8px 0; max-height:280px; white-space:pre-wrap}
.caution {color:var(--bs-warning-text-emphasis); font-weight:600}
.scroll {max-height:275px; overflow:auto; margin-top:6px; border-block:1px solid var(--bs-border-color)}
table {width:100%; text-align:left}
th, td {padding:7px 12px; vertical-align:top; max-width:340px; white-space:pre-wrap; border-bottom:1px solid var(--bs-border-color)}
th {position:sticky; top:0; background:var(--bs-tertiary-bg); white-space:nowrap; font-weight:600}
tr:last-child td {border-bottom:0}
footer {margin-top:16px; padding-top:13px; border-top:1px solid var(--bs-border-color); justify-content:flex-end}
footer span {flex:1 1 240px; font-size:13px; color:var(--bs-secondary-color); word-break:keep-all}
button {padding:7px 16px; background:transparent; color:inherit; border:1px solid var(--bs-border-color); border-radius:9px; font-weight:600}
button:hover:not(:disabled) {background:var(--bs-tertiary-bg)}
button.apply {background:#285dd9; border-color:#285dd9; color:#fff}
button.apply:hover:not(:disabled) {background:#153f9e}
button:disabled {opacity:.5}
.choice-list {display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr)); gap:10px; margin-top:13px}
button.choice {display:grid; grid-template-columns:32px minmax(0,1fr) auto; gap:11px; align-items:center;
  text-align:start; padding:12px; border-radius:14px; background:var(--bs-body-bg); line-height:1.4}
.choice-number {display:grid; place-items:center; width:32px; height:32px; border-radius:50%;
  color:var(--bs-primary-text-emphasis); background:var(--bs-primary-bg-subtle); font-variant-numeric:tabular-nums}
.choice-text {display:grid; gap:3px; overflow-wrap:anywhere; min-width:0}
.choice-text b {font-size:14px}
.choice-text span {font-size:13px; color:var(--bs-secondary-color); font-weight:500}
.choice i {color:var(--accent); font-size:13px}
button.choice:hover:not(:disabled), button.choice:focus-visible {border-color:var(--accent);
  background:color-mix(in srgb, var(--accent) 6%, var(--bs-body-bg))}
button.choice:focus-visible {outline:3px solid var(--accent); outline-offset:2px}
button.choice:disabled {opacity:.7; background:var(--bs-tertiary-bg); cursor:not-allowed}
.choice:disabled .choice-number {background:var(--bs-secondary-bg); color:var(--bs-secondary-color)}
.choice:disabled i {visibility:hidden}
@media(min-width:581px) and (max-height:940px) {
  .task {line-height:1.5}
  dl {gap:6px 18px}
  dl:not(:empty), .results, footer {margin-top:10px}
  footer {padding-top:10px}
}
@media(max-width:580px) {
  dl {grid-template-columns:1fr; gap:2px}
  dt:not(:first-child) {margin-top:6px}
  footer span {flex-basis:100%}
}
.diff {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:8px;margin:6px 0}
.diff code {grid-column:1/-1;overflow-wrap:anywhere}
.diff div {min-width:0;padding:8px;background:var(--bs-danger-bg-subtle);border-radius:6px}
.diff div:last-child {background:var(--bs-success-bg-subtle)}
.diff pre {white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2;background:none;color:inherit;margin:3px 0}
</style>
