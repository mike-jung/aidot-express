<script setup>
import {computed} from 'vue';
import {locale} from '../../composables/useI18n';
const props=defineProps({widget:Object});
const emit=defineEmits(['update']);
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const options=computed(()=>{
  const label=['labelField',tr('이름 필드','Label field'),'text','title'];
  const colors=['primary','secondary','success','danger','warning','info','dark','light'];
  const save=['buttonLabel',tr('저장 버튼','Submit label')];
  const confirm=['confirmBeforeSubmit',tr('저장 전 확인','Confirm submission'),'checkbox'];
  return ({
    fileTransfer:[
      ['api',tr('업로드 API','Upload API'),['/api/note-files','/api/uploads']],
      ['maxMB',tr('최대 용량 (MB)','Maximum size (MB)'),'number','5'],
      ['chooseLabel',tr('파일 선택 안내','File input label')],
      ['submitLabel',tr('전송 버튼','Upload label')],
      ['showList',tr('서버 목록 보기','Show server list'),'checkbox'],
    ],
    chart:[['chartType',tr('그래프','Chart'),['bar','line','pie','doughnut']],label,['valueField',tr('값 필드','Value field'),'text','price']],
    timeline:[['timeField',tr('시각 필드','Time field'),'text','date'],label],
    calendar:[['dateField',tr('날짜 필드','Date field'),'text','date'],label],
    progress:[['max',tr('최댓값','Maximum'),'number','100']],
    image:[['src',tr('이미지 경로','Image path'),'text','/assets/photo.jpg'],['alt',tr('대체 텍스트','Alternative text')]],
    markdown:[['body',tr('본문','Content'),'textarea']],
    button:[['variant',tr('버튼 색상','Button style'),colors]],
    formDialog:[['dialogTitle',tr('대화상자 제목','Dialog title')],save,['buttonVariant',tr('버튼 색상','Button style'),colors],confirm],
    form:[save,confirm],
    queryForm:[['submitLabel',tr('조회 버튼','Query label')]],
    list:[['maxRows',tr('표시할 행 수','Rows shown'),'number','5']],
    listPaged:[['perPage',tr('페이지당 항목 수','Page size'),'number','10']],
    search:[['placeholder',tr('검색창 안내','Placeholder')]],
  })[props.widget.kind]||[];
});
function set(key,event,type){
  const el=event.target;
  let value=type==='checkbox'?el.checked:el.value;
  if(type==='number'){
    value=Math.max(1,Math.min(key==='maxMB'?5:key==='max'?1e9:500,Math.floor(Number(value)||1)));
    el.value=String(value);
  }
  const config={...props.widget.config,[key]:value};
  if(key==='buttonLabel')config.submitLabel=value;
  emit('update',config);
}
</script>
<template>
 <div v-if="options.length" class="options">
  <label v-for="[key,title,type,example] in options" :key="key">
    {{title}}
    <select v-if="Array.isArray(type)" class="form-select form-select-sm" :value="widget.config?.[key]||type[0]" @change="set(key,$event,type)">
      <option v-for="v in type" :key="v" :value="v">{{tr(({bar:'막대',line:'꺾은선',pie:'원형',doughnut:'도넛',primary:'기본',secondary:'보조',success:'성공',danger:'위험',warning:'경고',info:'정보',dark:'어둡게',light:'밝게'})[v]||v,v)}}</option>
    </select>
    <textarea v-else-if="type==='textarea'" rows="5" :value="widget.config?.[key]" class="form-control form-control-sm" @change="set(key,$event,type)"/>
    <input v-else-if="type==='checkbox'" type="checkbox" :checked="widget.config?.[key]" @change="set(key,$event,type)">
    <input v-else class="form-control form-control-sm" :type="type||'text'" :min="type==='number'?1:undefined" :max="key==='maxMB'?5:undefined" :value="widget.config?.[key]" :placeholder="example" @change="set(key,$event,type)">
  </label>
  <small v-if="widget.kind==='fileTransfer'" class="text-secondary">
    {{tr('/api/note-files는 실습용 NoteFileController를 사용합니다. 내장 API는 /api/uploads입니다. 관리자 권한으로 로그인하세요. 공개할 수 있는 이미지만 업로드하세요.','Use NoteFileController or the built-in /api/uploads. Sign in as an administrator. Use only public images.')}}
  </small>
 </div>
</template>
<style scoped>
.options{display:grid;gap:8px;margin-bottom:14px;padding:10px;background:var(--bs-tertiary-bg);border-radius:10px;font-size:.8rem}
label{display:grid;grid-template-columns:minmax(72px,35%) minmax(0,1fr);align-items:center;gap:6px}
textarea{grid-column:1/-1}
input[type=checkbox]{justify-self:end}
</style>

