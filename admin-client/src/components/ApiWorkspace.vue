<script setup>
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
    unsaved:tr('저장하지 않은 변경이 있습니다','Save your edits first'),
    unavailable:tr('입력 규칙 조회 실패 · 다시 확인하세요','Could not load input rules. Retry.'),
    missingVariable:tr('변수 또는 앞 단계의 추출값 필요','Missing variable or previous capture'),
    missingPath:tr('경로 값 필요','Missing path value'),
    chooseChange:tr('수정할 항목을 하나 이상 선택하세요','Choose a field to change')+(partial.length?' ('+partial.join(', ')+')':''),
    invalidJson:tr('JSON 형식 확인','Invalid JSON'),
    items:tr('목록 입력값 확인','Check list items')
  };
  return issues.map(i=>[labels[i.reason],i.name,i.row?'['+i.row+']':'',i.itemField].filter(Boolean).join(' ')||tr('입력값 확인','Check inputs')).join(' · ');
}
function summary(check) {
  if (check.httpOnly) return tr('HTTP 확인 · 응답값 미검증','HTTP only · body not checked');
  if (check.ok) return tr('통과','Passed');
  return ({
    status:tr('상태 코드 불일치','Unexpected status')+(check.fields?.length?' · '+check.fields.join(', '):''),
    noChange:tr('변경 0건 · 결과 확인 필요','No rows changed · check result'),
    input:tr('입력값 확인 · 미전송','Invalid input · not sent'),
    body:tr('응답값 불일치','Unexpected value') + (check.path ? ' · ' + check.path : ''),
    capture:tr('추출할 값 없음','Missing capture')
  })[check.reason] || tr('요청 중단','Request stopped');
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
          <button type="button" :aria-label="t.name+' '+tr('닫기','Close')" @click="lab.close(t)"><i class="bi bi-x-lg"></i></button>
        </div>
      </div>
      <button class="btn btn-sm tool" @click="lab.toggle('new')"><i class="bi bi-plus-lg"></i> {{tr('새 요청','New request')}}</button>
      <button class="btn btn-sm tool" @click="lab.toggle('vars')"><i class="bi bi-braces"></i> {{tr('변수','Variables')}} {{Object.keys(lab.variables).length || ''}}</button>
    </div>
    <div v-if="lab.problem" role="alert" class="alert alert-warning py-2">{{lab.problem}}</div>
    <div v-else-if="lab.notice" role="status" class="text-primary mb-2">{{lab.notice}}</div>
    <div v-if="lab.checking" class="text-secondary mb-2" role="status">{{tr('저장한 요청과 입력 규칙 확인 중…','Checking saved requests…')}}</div>
    <CollectionPicker v-if="lab.pane==='builder'" :lab="lab" :key="lab.target" />
    <form v-if="lab.pane==='manage'" data-testid="collection-manage" class="tools" @submit.prevent="lab.renameGroup()">
      <div class="d-flex align-items-center mb-3">
        <strong class="me-auto">{{tr('컬렉션 관리','Manage collection')}}</strong>
        <button type="button" class="btn-close" @click="lab.pane=''" :aria-label="tr('닫기','Close')"></button>
      </div>
      <div class="d-flex align-items-end gap-2 flex-wrap">
        <label>{{tr('컬렉션 이름','Collection name')}}<input class="form-control form-control-sm" v-model="lab.groupLabel" maxlength="60" required></label>
        <button class="btn btn-primary btn-sm" :disabled="lab.busy||!lab.groupLabel.trim()||lab.groups.some(g=>g.name===lab.groupLabel.trim())">{{tr('이름 변경','Rename')}}</button>
      </div>
      <div class="mt-1 text-danger" v-if="lab.groupLabel.trim()!==lab.target&&lab.groups.some(g=>g.name===lab.groupLabel.trim())">{{tr('이미 쓰는 이름입니다.','Name already in use.')}}</div>
      <button class="btn btn-sm btn-outline-danger mt-3" type="button" :disabled="lab.busy" @click="lab.deleteGroup()">{{tr('컬렉션 삭제','Delete collection')}}</button>
    </form>
    <section v-if="lab.pane==='review' && lab.review" class="tools" data-testid="collection-review">
      <div class="d-flex gap-2 align-items-center flex-wrap">
        <strong class="me-auto text-break">{{lab.review.group.name}} · {{tr('실행 전 확인','Review requests')}}</strong>
        <button class="btn btn-sm btn-outline-primary" :disabled="lab.busy" @click="lab.inspect(lab.review.group)">{{tr('다시 확인','Recheck')}}</button>
        <button class="btn-close" @click="lab.pane=''" :aria-label="tr('닫기','Close')"></button>
      </div>
      <p class="text-secondary mt-2 mb-2">{{tr('저장한 순서와 값으로 실행합니다. 요청을 열어 입력값과 검증 조건을 저장하세요.','Runs saved values in order. Open a request to edit its inputs and checks.')}}</p>
      <p class="mb-2 text-secondary" v-if="lab.review.steps.some(s=>s.unknown)">{{tr('서버가 제공한 입력 규칙만 자동 검사합니다.','Only rules provided by the server are checked automatically.')}}</p>
      <div v-for="(s,i) in lab.review.steps" :key="i" class="border-top py-2 d-flex align-items-start gap-2">
        <div class="flex-grow-1 text-break">
          <strong>{{i+1}}. {{s.entry.name}}</strong>
          <code class="d-block text-secondary">{{s.entry.method}} {{s.entry.fullPath}}</code>
          <div v-if="entrySummary(s.entry)" class="plan-data">{{entrySummary(s.entry)}}</div>
          <div v-if="s.entry.rule.from" class="text-primary">{{s.entry.rule.from}} → {{s.entry.rule.as}}</div>
          <div v-if="s.entry.rule.status || s.entry.rule.path" class="text-secondary">{{tr('기대 결과','Expected')}} · {{s.entry.rule.status}} {{s.entry.rule.path}} {{s.entry.rule.expected}}</div>
          <div v-for="(extra,n) in s.entry.rule.checks" :key="n" class="text-secondary">{{extra.path}} {{extra.expected}}</div>
          <div v-if="s.issues.length" class="text-danger fw-semibold">{{tr('입력 필요','Needs input')}} · {{issuesText(s.issues,s.partial)}}</div>
          <div v-else-if="s.negative" class="text-warning-emphasis">{{tr('오류 응답 시험 · 필수 항목 누락 허용','Negative test · missing fields allowed')}}</div>
        </div>
        <button class="btn btn-sm btn-outline-secondary text-nowrap" :disabled="lab.busy" @click="lab.editStep(lab.review.group,s.entry)">{{tr('요청 편집','Edit')}}</button>
      </div>
    </section>

    <form v-if="lab.pane==='new'" class="tools" @submit.prevent="lab.manual()">
      <div class="input-group input-group-sm">
        <select class="form-select" style="max-width:106px" v-model="lab.method" :aria-label="tr('요청 방식','Method')">
          <option v-for="method in METHODS" :key="method">{{method}}</option>
        </select>
        <input class="form-control" v-model.trim="lab.url" placeholder="/api/snack/:id" :aria-label="tr('요청 경로','Request path')" required>
        <button type="submit" class="btn btn-primary">{{tr('열기','Open')}}</button>
      </div>
      <div class="mt-1 text-secondary">{{tr('접속 중인 서버의 /api/ 경로만 입력하세요. 여는 즉시 전송되지는 않습니다.','Enter a local /api/ path. Opening a tab does not send a request.')}}</div>
    </form>
    <form v-if="lab.pane==='vars'" class="tools" @submit.prevent="lab.updateVars">
      <div class="fw-bold mb-2">{{tr('이 화면에서만 쓰는 변수','Temporary variables')}}</div>
      <div class="d-flex gap-2 mb-1" v-for="(v,i) in lab.vars" :key="i">
        <input class="form-control form-control-sm" v-model.trim="v.key" placeholder="createdId" :aria-label="tr('변수 이름','Name')">
        <input class="form-control form-control-sm" v-model="v.value" autocomplete="off" :type="/token|password|secret|key/i.test(v.key)?'password':'text'" :placeholder="tr('값','Value')" :aria-label="tr('변수 값','Value')">
        <button type="button" class="btn btn-sm tool" @click="lab.vars.splice(i,1)" :aria-label="tr('변수 삭제','Remove variable')"><i class="bi bi-trash"></i></button>
      </div>
      <div class="d-flex gap-2 align-items-center flex-wrap">
        <button type="button" class="btn btn-sm tool" @click="lab.vars.push({key:'',value:''})">+ {{tr('변수 추가','Add variable')}}</button>
        <span class="text-secondary">{{tr('입력 예','Example')}} <code>{{example}}</code></span>
        <button type="submit" class="btn btn-sm btn-primary ms-auto">{{tr('완료','Done')}}</button>
      </div>
    </form>
    <section v-if="lab.run" class="tools" aria-live="polite">
      <div class="d-flex gap-2 align-items-center">
        <strong>{{lab.run.name}}</strong>
        <span>{{lab.run.results.filter(r=>r.check.ok).length}} / {{lab.run.total}} {{lab.run.results.some(r=>r.check.httpOnly)?tr('응답 확인','responses checked'):tr('통과','passed')}}</span>
        <button v-if="lab.running" class="btn btn-sm btn-outline-danger ms-auto" @click="lab.cancelRun">{{tr('중지','Stop')}}</button>
        <button v-else class="btn-close ms-auto" :aria-label="tr('결과 닫기','Close results')" @click="lab.run=null"></button>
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
      <h6>{{tr('테스트할 요청을 선택하세요','Choose a request')}}</h6>
      <span>{{tr('왼쪽에서 컨트롤러 이름이나 경로를 검색하세요.','Find a controller or path in the route list.')}}</span>
    </div>
    <article v-for="t in lab.tabs" :key="t.id" v-show="t===lab.active && !lab.running && !['builder','review','manage'].includes(lab.pane)">
      <div class="d-flex align-items-center flex-wrap gap-1 mb-2">
        <strong class="me-auto text-break">{{t.route.controllerName}} · {{t.route.handler}}</strong>
        <button class="btn btn-sm tool" :class="{on:lab.pane==='save'}" @click="lab.toggle('save')"><i class="bi bi-bookmark"></i> {{tr('저장','Save')}}</button>
        <button class="btn btn-sm tool" @click="lab.duplicate(t)"><i class="bi bi-copy"></i> {{tr('복제','Duplicate')}}</button>
        <button class="btn btn-sm tool" :class="{on:lab.pane==='rule'}" @click="lab.toggle('rule')"><i class="bi bi-check2-circle"></i> {{tr('검증','Checks')}}</button>
      </div>
      <form v-if="t===lab.active && lab.pane==='save'" @submit.prevent="lab.save()" class="tools">
        <div class="d-flex gap-2 align-items-end flex-wrap">
          <label>{{tr('컬렉션','Collection')}}<input class="form-control form-control-sm" required v-model="lab.folder" list="request-folders" maxlength="60"></label>
          <datalist id="request-folders"><option v-for="g in lab.groups" :key="g.name" :value="g.name"></option></datalist>
          <label>{{tr('요청 이름','Request name')}}<input class="form-control form-control-sm" required v-model="lab.label" maxlength="80"></label>
          <button type="submit" class="btn btn-sm btn-primary">{{tr('컬렉션에 저장','Save to collection')}}</button>
        </div>
        <div class="text-secondary mt-2">{{tr('이 브라우저에 저장합니다. 개인정보는 예시로 바꾸고 인증 정보는 변수로 입력하세요.','Stored in this browser. Use sample data and variables for credentials.')}}</div>
      </form>
      <div class="tools" v-if="t===lab.active && lab.pane==='rule'" @input="t.result=null">
        <div class="d-flex flex-wrap gap-2 mb-2">
          <label>{{tr('예상 상태','Status')}}<input class="form-control form-control-sm" v-model.trim="t.rule.status" placeholder="200" inputmode="numeric" maxlength="3"></label>
          <label>{{tr('응답 경로','Response path')}}<input class="form-control form-control-sm" v-model.trim="t.rule.path" :placeholder="tr('예) data.price','e.g. data.price')"></label>
          <label>{{tr('기대값','Expected value')}}<input class="form-control form-control-sm" v-model="t.rule.expected" :placeholder="tr('예) 1700','e.g. 1700')"></label>
        </div>
        <div v-for="(check,index) in t.rule.checks" :key="index" class="d-flex flex-wrap align-items-end gap-2 mb-2">
          <label>{{tr('추가 응답 경로','Additional path')}}<input class="form-control form-control-sm" v-model.trim="check.path"></label>
          <label>{{tr('기대값','Expected value')}}<input class="form-control form-control-sm" v-model="check.expected"></label>
          <button type="button" class="btn btn-outline-secondary btn-sm" @click="t.rule.checks.splice(index,1);t.result=null">{{tr('조건 삭제','Remove check')}}</button>
        </div>
        <div class="d-flex flex-wrap align-items-end gap-2">
          <label>{{tr('다음 요청에 쓸 값','Extract from')}}<input class="form-control form-control-sm" v-model.trim="t.rule.from" placeholder="data.insertId"></label>
          <label>{{tr('변수 이름','Save as')}}<input class="form-control form-control-sm" v-model.trim="t.rule.as" placeholder="createdId"></label>
          <button class="btn btn-sm btn-outline-primary" @click="Object.assign(t.rule,{status:'201',from:'data.insertId',as:t.rule.as||'createdId'});t.result=null" v-if="t.route.method==='POST'">{{tr('등록 번호 예시','ID example')}}</button>
        </div>
        <div class="mt-2 text-secondary">{{tr('다음 요청의 id 칸에','Use')}} <code>{{captureExample(t.rule.as)}}</code> {{tr('를 입력하고 각 요청을 저장하세요.','in the next id field and save both requests.')}}</div>
      </div>
      <div v-if="t.result || t.follow" class="d-flex flex-wrap align-items-center gap-2 mb-2" role="status">
        <span v-if="t.result" :class="t.result.ok?'text-success':'text-danger'">{{tr('응답 검증','Check')}} · {{summary(t.result)}} {{t.result.capture?' · '+Object.keys(t.result.capture)[0]:''}}</span>
        <button v-if="t.follow" class="btn btn-outline-primary btn-sm" @click="lab.follow(t)"><i class="bi bi-arrow-right-circle"></i> {{tr('등록한 항목 조회','Open GET')}} · ID {{t.follow.id}}</button>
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
