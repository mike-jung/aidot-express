<script setup>
import copyText from '../locales/ui/ApiWorkspace.js';
import ApiCallForm from './ApiCallForm.vue';
import CollectionPicker from './CollectionPicker.vue';
import {entrySummary} from '../utils/collectionPlan.js';
import {tr} from '../composables/useApiWorkspace';
import {METHODS} from '../utils/apiCollections';
const {lab} = defineProps({lab:{type:Object,required:true}});
function scrollTabs(event) {
  const tabs=event.currentTarget;
  if (tabs.scrollWidth <= tabs.clientWidth || event.deltaX || event.ctrlKey) return;
  const x=tabs.scrollLeft;
  tabs.scrollLeft+=event.deltaY;
  if(tabs.scrollLeft!==x)event.preventDefault();
}
const captureExample=(name='')=>'{{'+(name||'createdId')+'}}';
const example=captureExample();
function issuesText(issues,partial=[]){
  const labels={
    unsaved:tr(...copyText.msgSaveYourEditsFirst),
    unavailable:tr(...copyText.msgCouldNotLoadInputRulesRetry),
    missingVariable:tr(...copyText.msgMissingVariableOrPreviousCapture),
    missingPath:tr(...copyText.msgMissingPathValue),
    chooseChange:tr(...copyText.msgChooseAFieldToChange)+(partial.length?' ('+partial.join(', ')+')':''),
    invalidJson:tr(...copyText.msgInvalidJSON),
    items:tr(...copyText.msgCheckListItems)
  };
  return issues.map(i=>[labels[i.reason],i.name,i.row?'['+i.row+']':'',i.itemField].filter(Boolean).join(' ')||tr(...copyText.msgCheckInputs)).join(' · ');
}
function summary(check) {
  if (check.httpOnly) return tr(...copyText.msgHTTPOnlyBodyNotChecked);
  if (check.ok) return tr(...copyText.msgPassed);
  return ({
    status:tr(...copyText.msgUnexpectedStatus)+(check.fields?.length?' · '+check.fields.join(', '):''),
    noChange:tr(...copyText.msgNoRowsChangedCheckResult),
    input:tr(...copyText.msgInvalidInputNotSent),
    body:tr(...copyText.msgUnexpectedValue) + (check.path ? ' · ' + check.path : ''),
    capture:tr(...copyText.msgMissingCapture)
  })[check.reason] || tr(...copyText.msgRequestStopped);
}
</script>

<template>
  <div class="request-workspace small">
    <div class="d-flex align-items-center mb-2 flex-wrap gap-1">
      <div class="files" v-if="lab.tabs.length" @wheel="scrollTabs">
        <div v-for="t in lab.tabs" :key="t.id" :class="{chosen:t===lab.active}" class="file">
          <button type="button" :id="'request-'+t.id" @click="lab.select(t)" :aria-pressed="t===lab.active" :title="t.route.fullPath">
            <b>{{t.route.method}}</b> {{t.name}}
          </button>
          <button type="button" :aria-label="t.name+' '+tr(...copyText.msgClose)" @click="lab.close(t)"><i class="bi bi-x-lg"></i></button>
        </div>
      </div>
      <button class="btn btn-sm tool" @click="lab.toggle('new')"><i class="bi bi-plus-lg"></i> {{tr(...copyText.msgNewRequest)}}</button>
      <button class="btn btn-sm tool" @click="lab.toggle('vars')"><i class="bi bi-braces"></i> {{tr(...copyText.msgVariables)}} {{Object.keys(lab.variables).length || ''}}</button>
    </div>
    <div v-if="lab.problem" role="alert" class="alert alert-warning py-2">{{lab.problem}}</div>
    <div v-else-if="lab.notice" role="status" class="text-primary mb-2">{{lab.notice}}</div>
    <div v-if="lab.checking" class="text-secondary mb-2" role="status">{{tr(...copyText.msgCheckingSavedRequests)}}</div>
    <CollectionPicker v-if="lab.pane==='builder'" :lab="lab" :key="lab.target" />
    <form v-if="lab.pane==='manage'" data-testid="collection-manage" class="tools" @submit.prevent="lab.renameGroup()">
      <div class="d-flex align-items-center mb-3">
        <strong class="me-auto">{{tr(...copyText.msgManageCollection)}}</strong>
        <button type="button" class="btn-close" @click="lab.pane=''" :aria-label="tr(...copyText.msgClose)"></button>
      </div>
      <div class="d-flex align-items-end gap-2 flex-wrap">
        <label>{{tr(...copyText.msgCollectionName)}}<input class="form-control form-control-sm" v-model="lab.groupLabel" maxlength="60" required></label>
        <button class="btn btn-primary btn-sm" :disabled="lab.busy||!lab.groupLabel.trim()||lab.groups.some(g=>g.name===lab.groupLabel.trim())">{{tr(...copyText.msgRename)}}</button>
      </div>
      <div class="mt-1 text-danger" v-if="lab.groupLabel.trim()!==lab.target&&lab.groups.some(g=>g.name===lab.groupLabel.trim())">{{tr(...copyText.msgNameAlreadyInUse)}}</div>
      <button class="btn btn-sm btn-outline-danger mt-3" type="button" :disabled="lab.busy" @click="lab.deleteGroup()">{{tr(...copyText.msgDeleteCollection)}}</button>
    </form>
    <section v-if="lab.pane==='review' && lab.review" class="tools" data-testid="collection-review">
      <div class="d-flex gap-2 align-items-center flex-wrap">
        <strong class="me-auto text-break">{{lab.review.group.name}} · {{tr(...copyText.msgReviewRequests)}}</strong>
        <button class="btn btn-sm btn-outline-primary" :disabled="lab.busy" @click="lab.inspect(lab.review.group)">{{tr(...copyText.msgRecheck)}}</button>
        <button class="btn-close" @click="lab.pane=''" :aria-label="tr(...copyText.msgClose)"></button>
      </div>
      <p class="text-secondary mt-2 mb-2">{{tr(...copyText.msgRunsSavedValuesInOrderOpenARequest)}}</p>
      <p class="mb-2 text-secondary" v-if="lab.review.steps.some(s=>s.unknown)">{{tr(...copyText.msgOnlyRulesProvidedByTheServerAreChecked)}}</p>
      <div v-for="(s,i) in lab.review.steps" :key="i" class="border-top py-2 d-flex align-items-start gap-2">
        <div class="flex-grow-1 text-break">
          <strong>{{i+1}}. {{s.entry.name}}</strong>
          <code class="d-block text-secondary">{{s.entry.method}} {{s.entry.fullPath}}</code>
          <div v-if="entrySummary(s.entry)" class="plan-data">{{entrySummary(s.entry)}}</div>
          <div v-if="s.entry.rule.from" class="text-primary">{{s.entry.rule.from}} → {{s.entry.rule.as}}</div>
          <div v-if="s.entry.rule.status || s.entry.rule.path" class="text-secondary">{{tr(...copyText.msgExpected)}} · {{s.entry.rule.status}} {{s.entry.rule.path}} {{s.entry.rule.expected}}</div>
          <div v-for="(extra,n) in s.entry.rule.checks" :key="n" class="text-secondary">{{extra.path}} {{extra.expected}}</div>
          <div v-if="s.issues.length" class="text-danger fw-semibold">{{tr(...copyText.msgNeedsInput)}} · {{issuesText(s.issues,s.partial)}}</div>
          <div v-else-if="s.negative" class="text-warning-emphasis">{{tr(...copyText.msgNegativeTestMissingFieldsAllowed)}}</div>
        </div>
        <button class="btn btn-sm btn-outline-secondary text-nowrap" :disabled="lab.busy" @click="lab.editStep(lab.review.group,s.entry)">{{tr(...copyText.msgEdit)}}</button>
      </div>
    </section>

    <form v-if="lab.pane==='new'" class="tools" @submit.prevent="lab.manual()">
      <div class="input-group input-group-sm">
        <select class="form-select" style="max-width:106px" v-model="lab.method" :aria-label="tr(...copyText.msgMethod)">
          <option v-for="method in METHODS" :key="method">{{method}}</option>
        </select>
        <input class="form-control" v-model.trim="lab.url" placeholder="/api/snack/:id" :aria-label="tr(...copyText.msgRequestPath)" required>
        <button type="submit" class="btn btn-primary">{{tr(...copyText.msgOpen)}}</button>
      </div>
      <div class="mt-1 text-secondary">{{tr(...copyText.msgEnterALocalApiPathOpeningATab)}}</div>
    </form>
    <form v-if="lab.pane==='vars'" class="tools" @submit.prevent="lab.updateVars">
      <div class="fw-bold mb-2">{{tr(...copyText.msgTemporaryVariables)}}</div>
      <div class="d-flex gap-2 mb-1" v-for="(v,i) in lab.vars" :key="i">
        <input class="form-control form-control-sm" v-model.trim="v.key" placeholder="createdId" :aria-label="tr(...copyText.msgName)">
        <input class="form-control form-control-sm" v-model="v.value" autocomplete="off" :type="/token|password|secret|key/i.test(v.key)?'password':'text'" :placeholder="tr(...copyText.msgValue)" :aria-label="tr(...copyText.msgValueVariant)">
        <button type="button" class="btn btn-sm tool" @click="lab.vars.splice(i,1)" :aria-label="tr(...copyText.msgRemoveVariable)"><i class="bi bi-trash"></i></button>
      </div>
      <div class="d-flex gap-2 align-items-center flex-wrap">
        <button type="button" class="btn btn-sm tool" @click="lab.vars.push({key:'',value:''})">+ {{tr(...copyText.msgAddVariable)}}</button>
        <span class="text-secondary">{{tr(...copyText.msgExample)}} <code>{{example}}</code></span>
        <button type="submit" class="btn btn-sm btn-primary ms-auto">{{tr(...copyText.msgDone)}}</button>
      </div>
    </form>
    <section v-if="lab.run" class="tools" aria-live="polite">
      <div class="d-flex gap-2 align-items-center">
        <strong>{{lab.run.name}}</strong>
        <span>{{lab.run.results.filter(r=>r.check.ok).length}} / {{lab.run.total}} {{lab.run.results.some(r=>r.check.httpOnly)?tr(...copyText.msgResponsesChecked):tr(...copyText.msgPassedVariant)}}</span>
        <button v-if="lab.running" class="btn btn-sm btn-outline-danger ms-auto" @click="lab.cancelRun">{{tr(...copyText.msgStop)}}</button>
        <button v-else class="btn-close ms-auto" :aria-label="tr(...copyText.msgCloseResults)" @click="lab.run=null"></button>
      </div>
      <div v-if="lab.running && lab.run.entry" class="py-1">{{lab.run.entry.name}}…</div>
      <div class="results">
        <div v-for="(r,i) in lab.run.results" :key="i" class="d-flex gap-2 py-1 border-top justify-content-between" :class="r.check.ok?'text-success':'text-danger'">
          <span class="text-break">{{i+1}}. {{r.entry.name}} · {{r.entry.method}}
            <small class="d-block text-secondary">{{entrySummary(r.entry)}}</small>
          </span>
          <span class="text-end">{{[r.status,r.transport,r.error||summary(r.check),r.ms!=null?r.ms+' ms':''].filter(Boolean).join(' · ')}}
            <small v-if="r.issues" class="d-block">{{issuesText(r.issues)}}</small>
          </span>
        </div>
      </div>
    </section>
    <div v-if="lab.run?.entry" hidden inert>
      <ApiCallForm :key="lab.run.results.length" :ref="lab.setRunner" :route="lab.run.entry" :prefill="lab.run.entry.draft" :variables="lab.run.vars" :run-only="true" />
    </div>
    <div v-if="!lab.active && !lab.pane && !lab.run" class="empty-view">
      <i class="bi bi-send"></i>
      <h6>{{tr(...copyText.msgChooseARequest)}}</h6>
      <span>{{tr(...copyText.msgFindAControllerOrPathInTheRoute)}}</span>
    </div>
    <article v-for="t in lab.tabs" :key="t.id" v-show="t===lab.active && !lab.running && !['builder','review','manage'].includes(lab.pane)">
      <div class="d-flex align-items-center flex-wrap gap-1 mb-2">
        <strong class="me-auto text-break">{{t.route.controllerName}} · {{t.route.handler}}</strong>
        <button class="btn btn-sm tool" :class="{on:lab.pane==='save'}" @click="lab.toggle('save')"><i class="bi bi-bookmark"></i> {{tr(...copyText.msgSave)}}</button>
        <button class="btn btn-sm tool" @click="lab.duplicate(t)"><i class="bi bi-copy"></i> {{tr(...copyText.msgDuplicate)}}</button>
        <button class="btn btn-sm tool" :class="{on:lab.pane==='rule'}" @click="lab.toggle('rule')"><i class="bi bi-check2-circle"></i> {{tr(...copyText.msgChecks)}}</button>
      </div>
      <form v-if="t===lab.active && lab.pane==='save'" @submit.prevent="lab.save()" class="tools">
        <div class="d-flex gap-2 align-items-end flex-wrap">
          <label>{{tr(...copyText.msgCollection)}}<input class="form-control form-control-sm" required v-model="lab.folder" list="request-folders" maxlength="60"></label>
          <datalist id="request-folders"><option v-for="g in lab.groups" :key="g.name" :value="g.name"></option></datalist>
          <label>{{tr(...copyText.msgRequestName)}}<input class="form-control form-control-sm" required v-model="lab.label" maxlength="80"></label>
          <button type="submit" class="btn btn-sm btn-primary">{{tr(...copyText.msgSaveToCollection)}}</button>
        </div>
        <div class="text-secondary mt-2">{{tr(...copyText.msgStoredInThisBrowserUseSampleDataAnd)}}</div>
      </form>
      <div class="tools" v-if="t===lab.active && lab.pane==='rule'" @input="t.result=null">
        <div class="d-flex flex-wrap gap-2 mb-2">
          <label>{{tr(...copyText.msgStatus)}}<input class="form-control form-control-sm" v-model.trim="t.rule.status" placeholder="200" inputmode="numeric" maxlength="3"></label>
          <label>{{tr(...copyText.msgResponsePath)}}<input class="form-control form-control-sm" v-model.trim="t.rule.path" :placeholder="tr(...copyText.msgEGDataPrice)"></label>
          <label>{{tr(...copyText.msgExpectedValue)}}<input class="form-control form-control-sm" v-model="t.rule.expected" :placeholder="tr(...copyText.msgEG1700)"></label>
        </div>
        <div v-for="(check,index) in t.rule.checks" :key="index" class="d-flex flex-wrap align-items-end gap-2 mb-2">
          <label>{{tr(...copyText.msgAdditionalPath)}}<input class="form-control form-control-sm" v-model.trim="check.path"></label>
          <label>{{tr(...copyText.msgExpectedValue)}}<input class="form-control form-control-sm" v-model="check.expected"></label>
          <button type="button" class="btn btn-outline-secondary btn-sm" @click="t.rule.checks.splice(index,1);t.result=null">{{tr(...copyText.msgRemoveCheck)}}</button>
        </div>
        <div class="d-flex flex-wrap align-items-end gap-2">
          <label>{{tr(...copyText.msgExtractFrom)}}<input class="form-control form-control-sm" v-model.trim="t.rule.from" placeholder="data.insertId"></label>
          <label>{{tr(...copyText.msgSaveAs)}}<input class="form-control form-control-sm" v-model.trim="t.rule.as" placeholder="createdId"></label>
          <button class="btn btn-sm btn-outline-primary" @click="Object.assign(t.rule,{status:'201',from:'data.insertId',as:t.rule.as||'createdId'});t.result=null" v-if="t.route.method==='POST'">{{tr(...copyText.msgIDExample)}}</button>
        </div>
        <div class="mt-2 text-secondary">{{tr(...copyText.msgUse)}} <code>{{captureExample(t.rule.as)}}</code> {{tr(...copyText.msgInTheNextIdFieldAndSaveBoth)}}</div>
      </div>
      <div v-if="t.result || t.follow" class="d-flex flex-wrap align-items-center gap-2 mb-2" role="status">
        <span v-if="t.result" :class="t.result.ok?'text-success':'text-danger'">{{tr(...copyText.msgCheck)}} · {{summary(t.result)}} {{t.result.capture?' · '+Object.keys(t.result.capture)[0]:''}}</span>
        <button v-if="t.follow" class="btn btn-outline-primary btn-sm" @click="lab.follow(t)"><i class="bi bi-arrow-right-circle"></i> {{tr(...copyText.msgOpenGET)}} · ID {{t.follow.id}}</button>
      </div>
      <ApiCallForm :route="t.route" :prefill="t.prefill" :variables="lab.variables" :ref="el=>lab.setForm(t.id,el)" @called="lab.afterCall(t,$event)" />
    </article>
  </div>
</template>
<style scoped>
.request-workspace{min-width:0;color:var(--bs-body-color)}
.plan-data{font-family:var(--bs-font-monospace);font-size:.92em;overflow-wrap:anywhere;margin:3px 0}
.files{display:flex;flex:1;min-width:132px;overflow:auto;scrollbar-width:thin;gap:3px;scroll-snap-type:x proximity}
.file{display:flex;flex:none;align-items:center;border-bottom:2px solid transparent;color:var(--bs-secondary-color)}
.file button{background:transparent;border:0;color:inherit;padding:7px;white-space:nowrap;max-width:200px;overflow:hidden;text-overflow:ellipsis}
.file{scroll-snap-align:start;border-radius:6px 6px 0 0}.file button:first-child{font-size:13px}.file b{font-size:11px;margin-right:4px}
.file button:last-child{padding:6px;font-size:11px;color:var(--bs-secondary-color)}
.file button:last-child:hover{background:var(--bs-secondary-bg);border-radius:.3rem}
@media(max-width:767px){.files{flex-basis:100%}}
.chosen,.file:hover{background:rgba(37,99,235,.085);color:var(--bs-emphasis-color)}
.chosen{border-color:#2563eb}.chosen b{color:var(--bs-link-color)}
.tool{color:var(--bs-secondary-color);padding:.25rem .45rem;font-size:13px}
.tool:hover,.tool.on{background:rgba(37,99,235,.09);color:var(--bs-link-color)}
.tools{padding:12px;margin-bottom:12px;background:var(--bs-tertiary-bg);border:1px solid var(--bs-border-color);border-radius:.6rem}
.tools label{flex:1;min-width:105px;font-size:12px;font-weight:600}
.tools label input{margin-top:3px}
.empty-view{display:grid;justify-items:center;text-align:center;gap:10px;padding:68px 8px;color:var(--bs-secondary-color)}
.empty-view h6{margin:0;color:var(--bs-emphasis-color)}.empty-view i{font-size:28px;color:var(--bs-link-color)}
.results{max-height:55vh;overflow:auto;margin-top:6px}
</style>
