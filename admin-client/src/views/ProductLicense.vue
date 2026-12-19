<script setup>
import { useFormat } from '../composables/useFormat';
import {computed,ref,onMounted} from 'vue';
import {useI18n} from '../composables/useI18n';
import {useUiFlagsStore} from '../stores/uiFlags';
import http from '../api/http';

const props=defineProps({embedded:Boolean});
const emit=defineEmits(['close','saved']);
const {t,locale}=useI18n();
const flags=useUiFlagsStore();
const tr=k=>t('productPermit.'+k);
const txt=(ko,en)=>locale.value==='ko'?ko:en;
const dialog=ref(),chooser=ref(),record=ref(null),preview=ref(null),action=ref(''),pending=ref(''),busy=ref(false);
const problem=ref(''),feedback=ref(''),target=ref('');
const current=computed(()=>record.value?.license);
const full=computed(()=>record.value?.edition==='full');
const active=computed(()=>record.value?.state==='active');
const awaiting=computed(()=>record.value && !full.value && record.value.mode!=='public' && active.value);
const external=computed(()=>record.value?.installedEdition==='public' && !record.value.sidecar);
const api='/api/admin/product-license/';
const {localeTag}=useFormat();
const date=value=>value?new Intl.DateTimeFormat(localeTag.value,
  {year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false,timeZoneName:'short'}).format(new Date(value)):tr('perpetual');
function type(l){return tr(l.type)+(l.months?' · '+l.months+tr('months'):'')}
const explanation=computed(()=>{
  if(!record.value)return '';
  if(record.value.awaitingRestart)return txt('서명과 설치 파일을 확인했습니다. 서버를 다시 시작하면 Enterprise로 전환됩니다.','License and installation verified. Restart the server to use Enterprise.');
  if(awaiting.value || (external.value && !record.value.moduleAvailable)){
    if(record.value.moduleStatus==='SOURCE_ONLY')return txt('소스 실행 환경입니다. Enterprise 서버 배포본에서 라이선스를 사용하세요.','Use the Enterprise server package for a source installation.');
    if(!['NOT_INSTALLED','UNPAIRED',null].includes(record.value.moduleStatus))
      return txt('Enterprise 설치 파일을 확인할 수 없습니다. 같은 릴리스와 운영체제의 원본을 다시 준비하세요.','Check the matching Enterprise package and its integrity.');
    return txt('Enterprise 전환 시 같은 릴리스의 Full 패키지를 설치 폴더의 enterprise/에 풀고 재시작하세요.','To upgrade, extract the matching Full package into enterprise/ under the install folder and restart.');
  }
  if(record.value.state==='off' && full.value)return txt('기존 Full 설치본입니다. Public으로 전환한 후에는 유효한 라이선스가 있어야 Enterprise로 돌아올 수 있습니다.','Legacy Full installation. After switching to Public, a valid license is required to return to Enterprise.');
  if(!full.value && active.value)return txt('등록한 라이선스는 유지됩니다. Enterprise로 전환하면 다시 사용할 수 있습니다.','Your license is retained. Switch to Enterprise to use it again.');
  if(record.value.state==='expired')return txt('유효기간이 지나 Public 기능만 사용할 수 있습니다. 새 파일로 갱신하세요.','Your license has expired. Renew to resume Enterprise.');
  return '';
});
function reset(){preview.value=null;pending.value='';target.value='';problem.value='';feedback.value='';}
function report(e){
  const code=String(e?.response?.data?.message||'').replace('LICENSE_','').toLowerCase();
  const msg={
    changed:txt('등록 정보가 변경됐습니다. 새로고침 후 다시 시도하세요.','The license has changed. Refresh and retry.'),
    renewal:txt('같은 기관의 유효기간이 더 긴 파일을 선택하세요. 다른 기관은 신규 등록을 사용하세요.','Choose a longer license for the same site or register a new one.'),
    path:txt('서버에서 지정한 파일은 터미널에서 교체하세요.','Replace the configured file on the server.'),
    required:txt('유효한 라이선스 파일을 먼저 등록하세요.','Register a valid license first.')
  };
  problem.value=msg[code]||tr(['signature','product','expired','future','invalid'].includes(code)?code:'failure');
}
async function run(fn){
  if(busy.value)return;
  busy.value=true;problem.value='';
  try{await fn()}catch(e){report(e)}finally{busy.value=false}
}
async function refresh(){
  reset();
  await run(async()=>{
    record.value=(await http.get(api+'status',{timeout:60000})).data.data;
    if(flags.flags?.edition!==record.value.edition)await flags.load();
  });
}
onMounted(()=>{
  if(!props.embedded)dialog.value.showModal();
  refresh();
});
function pick(kind){
  reset();action.value=kind;
  chooser.value.value='';chooser.value.click();
}
const fields=()=>({action:action.value,previousId:current.value?.licenseId??null});
async function choose(event){
  const file=event.target.files?.[0];if(!file)return;
  if(!file.size||file.size>16384){problem.value=tr('invalid');return}
  await run(async()=>{
    const raw=await file.text();
    preview.value=(await http.post(api+'check',{file:raw,...fields()})).data.data;
    if(preview.value.state==='active')pending.value=raw;
  });
}
async function commit(){
  if(!pending.value&&!target.value)return;
  await run(async()=>{
    const mode=target.value;
    const response=mode?await http.post(api+'mode',{mode,previousId:current.value?.licenseId??null},{timeout:60000}):
      await http.post(api+'apply',{file:pending.value,...fields()},{timeout:60000});
    record.value=response.data.data;reset();
    await flags.load();emit('saved');
    if(!mode)feedback.value=action.value==='renew'?txt('라이선스를 갱신했습니다.','License renewed.'):txt('라이선스를 등록했습니다.','License registered.');
    else if(!awaiting.value) feedback.value=txt('사용 버전을 변경했습니다.','Edition changed.');
    if(mode==='public'||(full.value&&flags.flags?.remoteSupportAvailable===false && mode==='enterprise'))
      feedback.value+=txt(' 실행 중인 부가 서비스까지 반영하려면 서버를 다시 시작하세요.',' Restart the server to update running services.');
  });
}
</script>
<template>
  <component :is="embedded?'section':'dialog'" ref="dialog" class="permit" :class="{standalone:!embedded}"
      aria-labelledby="license-title" :closedby="embedded ? undefined : 'none'" @cancel.prevent @close="emit('close')" data-testid="license-pane">
    <header>
      <h2 id="license-title">{{tr('title')}}</h2>
      <button class="refresh" type="button" @click="refresh" :disabled="busy"><i class="bi bi-arrow-clockwise"></i> {{txt('새로고침','Refresh')}}</button>
      <button v-if="!embedded" class="btn-close" @click="dialog.close()" :aria-label="tr('close')"></button>
    </header>
    <div class="lic-error" role="alert" v-if="problem">{{problem}}</div>
    <small v-if="busy&&!record" role="status">{{txt('등록 정보를 확인하고 있습니다.','Checking license…')}}</small>
    <template v-if="record">
      <div class="summary" :class="{full}">
        <div><small>{{txt('현재 사용 버전','Active edition')}}</small>
          <strong data-testid="active-edition">{{full?'Enterprise':'Public'}}</strong>
        </div>
        <div class="right">
          <span class="state" :class="{valid:active,warn:['expired','future','invalid'].includes(record.state)}">
            {{ record.state==='off'?txt('미등록','Not registered'):tr(record.state) }}
          </span>
          <small v-if="active">{{record.daysLeft===null?tr('perpetual'):txt(record.daysLeft+'일 남음',record.daysLeft+' days left')}}</small>
        </div>
      </div>
      <dl v-if="current" class="current">
        <dt>{{tr('owner')}}</dt><dd>{{current.site}}</dd>
        <dt>{{tr('type')}}</dt><dd>{{type(current)}}</dd>
        <dt>{{txt('발급일','Issued')}}</dt><dd>{{date(current.issuedAt)}}</dd>
        <dt>{{tr('end')}}</dt><dd :class="{soon:record.daysLeft!==null && record.daysLeft<=30}">{{date(current.expiresAt)}}</dd>
        <dt>{{txt('라이선스 ID','License ID')}}</dt><dd class="id">{{current.licenseId}}</dd>
      </dl>
      <p class="info" v-if="explanation">{{explanation}}</p>
      <p v-if="!record.canUpload" class="info">{{txt('외부 경로로 관리 중입니다. 서버에서 파일을 교체한 뒤 새로고침하세요.','This file is managed outside the console. Replace it on the server and refresh.')}}</p>
      <div v-if="feedback" class="notice" role="status">{{feedback}}</div>
      <div v-if="preview" class="review">
        <b>{{action==='renew'?txt('갱신 정보 확인','Confirm renewal'):txt('등록 정보 확인','Confirm registration')}}</b>
        <p>{{preview.license.site}} · {{type(preview.license)}} · {{tr(preview.state)}}</p>
        <p>{{tr('end')}}　{{date(preview.license.expiresAt)}}</p>
        <p v-if="pending">{{current ? txt('기존 파일을 교체합니다. ','Replaces the current file. '):''}}{{external?txt('등록 후 Enterprise 서버 설치와 재시작이 필요합니다.','Install the matching package and restart.'):txt('적용하면 Enterprise 기능을 사용합니다.','Applying enables Enterprise.')}}</p>
      </div>
      <div v-if="target" class="review">
        <b>{{target==='public'?txt('Public으로 전환할까요?','Switch to Public?'):txt('Enterprise로 전환할까요?','Switch to Enterprise?')}}</b>
        <p v-if="target==='public'">{{active?txt('라이선스와 업무 데이터는 유지하고 Enterprise 전용 기능을 중지합니다.','Keeps your license and data. Enterprise features stop.'):txt('다시 Enterprise로 전환하려면 유효한 라이선스가 필요합니다.','Returning to Enterprise will require a valid license.')}}</p>
        <p v-else>{{external?txt('Enterprise 설치 파일 확인 후 재시작이 필요합니다.','Restart after installing the matching package.'):txt('등록된 라이선스로 전용 기능을 사용합니다.','Use the registered license.')}}</p>
      </div>
      <input ref="chooser" id="license-picker" type="file" hidden accept=".json,.lic,.license" @change="choose"/>
      <footer v-if="preview||target">
        <button class="btn btn-sm btn-outline-secondary" type="button" :disabled="busy" @click="reset">{{txt('취소','Cancel')}}</button>
        <button class="btn btn-sm btn-primary" type="button" data-action="apply-license" :disabled="busy||(!pending&&!target)" @click="commit">
          {{target?txt('전환 확인','Confirm switch'):action==='renew'?txt('갱신 적용','Apply renewal'):tr('apply')}}
        </button>
      </footer>
      <footer v-else>
        <button v-if="full||active&&record.mode==='public'" class="btn btn-sm btn-outline-secondary me-auto" type="button"
                data-action="change-edition" :disabled="busy" @click="reset();target=full?'public':'enterprise'">
          <i class="bi bi-arrow-left-right"></i> {{full?txt('Public으로 전환','Switch to Public'):txt('Enterprise로 전환','Switch to Enterprise')}}
        </button>
        <button v-else-if="awaiting" class="btn btn-sm btn-outline-secondary me-auto" type="button" data-action="change-edition" :disabled="busy" @click="reset();target='public'">{{txt('Public 유지','Keep Public')}}</button>
        <button v-if="record.canUpload" type="button" class="btn btn-sm" :class="current?.expiresAt?'btn-outline-primary':'btn-primary'" data-action="register-license" :disabled="busy" @click="pick('register')">
          <i class="bi bi-file-earmark-arrow-up"></i> {{current?txt('신규 등록','Register new'):txt('라이선스 등록','Register license')}}
        </button>
        <button v-if="record.canUpload&&current?.expiresAt" class="btn btn-sm btn-primary" type="button" data-action="renew-license" :disabled="busy" @click="pick('renew')">{{txt('라이선스 갱신','Renew license')}}</button>
      </footer>
    </template>
  </component>
</template>
<style scoped>
.permit{color:var(--bs-body-color);font-size:14px;word-break:keep-all}
.standalone{padding:24px;background:var(--bs-body-bg);border:1px solid var(--bs-border-color);border-radius:18px;width:min(580px,94vw);max-height:92dvh}
.standalone::backdrop{background:#14244366}
header,footer,.summary{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
h2{font-size:16px;font-weight:740;margin:0 auto 0 0}
.refresh{border:none;background:none;color:var(--bs-secondary-color);font-size:13px}
.summary{justify-content:space-between;padding:15px 18px;border:1px solid #427bec40;border-radius:14px;background:linear-gradient(114deg,#347bff14,transparent);margin:16px 0}
.summary.full{border-color:#d9a13d73;background:linear-gradient(115deg,#efa02617,transparent)}
.summary div{display:grid;gap:4px}
.summary strong{font-size:24px;font-weight:750;line-height:1.14;letter-spacing:-.02em}
.right{text-align:right;justify-items:end}
.state{padding:3px 10px;border-radius:8px;color:var(--bs-secondary-color);background:var(--bs-secondary-bg);font-size:13px;font-weight:640}
.valid{color:var(--bs-primary-text-emphasis);background:var(--bs-primary-bg-subtle)}
.warn,.soon{color:var(--bs-danger-text-emphasis);background:var(--bs-danger-bg-subtle)}
dl{display:grid;grid-template-columns:8rem minmax(0,1fr);row-gap:10px;margin:12px 2px}
dt{color:var(--bs-secondary-color);font-weight:520}
dd{margin:0;overflow-wrap:anywhere;font-weight:580}
.id{font:13px/1.6 ui-monospace,Consolas,monospace}
.review,.info,.notice,.lic-error{border-radius:10px;line-height:1.55;padding:10px 13px;background:var(--bs-tertiary-bg);margin:10px 0}
.info{font-size:13px;color:var(--bs-secondary-color)}
.review,.notice{background:var(--bs-primary-bg-subtle);color:var(--bs-primary-text-emphasis)}
.review p{margin:.25rem 0 0}
.lic-error{background:var(--bs-danger-bg-subtle);color:var(--bs-danger-text-emphasis)}
footer{justify-content:flex-end;gap:8px;margin-top:15px;padding-top:15px;border-top:1px solid var(--bs-border-color)}
footer button{border-radius:9px;padding:7px 11px;font-size:13px}
@media(max-width:560px){dl{grid-template-columns:6.2rem minmax(0,1fr)}.id{font-size:11px}.summary{padding:12px}footer button{flex-grow:1}}
</style>
