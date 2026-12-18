<script setup>
import { computed, ref } from 'vue';
import { tr } from '../composables/useApiWorkspace';

const props = defineProps({ lab: { type: Object, required: true } });
const name = ref(props.lab.target || '');
const search = ref('');
const selected = ref(new Set());
const submitting = ref(false);
const busy = computed(() => props.lab.busy || submitting.value);
const targetGroup = computed(() => props.lab.groups.find(g => g.name === props.lab.target));
const existing = computed(() => targetGroup.value?.requests.length || 0);
const duplicate = computed(() => !props.lab.target && props.lab.groups.some(g => g.name === name.value.trim()));
const keyOf = route => route.method + ' ' + route.fullPath;
const catalog = computed(() => new Map(props.lab.catalog.flatMap(c => c.routes.map(r => [keyOf(r), r]))));
// Keep the user's selection order across searches. Resolve current route
// objects at submission time so a catalog refresh cannot add a removed API.
const chosen = computed(() => [...selected.value].map(k => catalog.value.get(k)).filter(Boolean));
const count = computed(() => chosen.value.length);
const total = computed(() => existing.value + count.value);
const valid = computed(() => name.value.trim() && !duplicate.value && count.value > 0 &&
  total.value <= 50 && (!props.lab.target || targetGroup.value) && !busy.value);
const visible = computed(() => {
  const words = search.value.trim().toLowerCase().split(/\s+/);
  return props.lab.catalog.map(c => {
    const routes = c.routes.filter(r => {
      const haystack = [c.controllerName, r.method, r.fullPath, r.handler].join(' ').toLowerCase();
      return words.every(word => haystack.includes(word));
    });
    const checked = routes.filter(r => selected.value.has(keyOf(r))).length;
    return { name: c.controllerName, routes, checked };
  }).filter(c => c.routes.length);
});

function toggle(routes, checked) {
  for (const route of routes) {
    if (checked) selected.value.add(keyOf(route));
    else selected.value.delete(keyOf(route));
  }
}
async function submit() {
  if (!valid.value) return;
  submitting.value = true;
  try { await props.lab.appendRoutes(name.value.trim(), chosen.value); }
  finally { submitting.value = false; }
}
function close() {
  if (!busy.value) props.lab.pane = '';
}
const colors = { GET:'read', POST:'create', PUT:'write', PATCH:'write', DELETE:'remove' };
</script>

<template>
  <form class="picker" data-testid="collection-picker" @submit.prevent="submit">
    <div class="d-flex align-items-center gap-2">
      <i class="bi bi-collection text-primary" aria-hidden="true"></i>
      <strong class="me-auto">{{ lab.target ? tr('API 추가','Add APIs') : tr('새 컬렉션','New collection') }}</strong>
      <button type="button" class="btn-close" :disabled="busy" :aria-label="tr('닫기','Close')" @click="close"></button>
    </div>
    <div class="pick-fields">
      <label>
        {{ tr('컬렉션 이름','Collection name') }}
        <input class="form-control form-control-sm" v-model="name" maxlength="60" required
               :readonly="!!lab.target" :disabled="busy" :aria-invalid="duplicate"
               :placeholder="tr('예) 주문 처리','e.g. Order processing')">
      </label>
      <label>
        {{ tr('API 검색','Find APIs') }}
        <input type="search" class="form-control form-control-sm" v-model="search" :disabled="busy"
               @keydown.enter.prevent
               :placeholder="tr('컨트롤러, 메서드, 경로','Controller, method, path')">
      </label>
    </div>
    <div v-if="duplicate" role="alert" class="text-danger">{{ tr('이미 있는 이름입니다. 기존 컬렉션에서 API 추가를 누르세요.','This name is in use. Choose Add APIs on the existing collection.') }}</div>

    <div class="catalog" :aria-busy="busy">
      <section v-for="c in visible" :key="c.name">
        <label class="group-head">
          <input class="form-check-input" type="checkbox" :checked="c.checked === c.routes.length"
                 :indeterminate="c.checked > 0 && c.checked < c.routes.length" :disabled="busy"
                 :aria-label="c.name + ' ' + tr('전체 선택','Select all')"
                 @change="toggle(c.routes, $event.target.checked)">
          <b>{{ c.name }}</b>
          <small class="ms-auto">{{ c.checked }} / {{ c.routes.length }}</small>
          <span>{{ tr('전체 선택','Select all') }}</span>
        </label>
        <label v-for="r in c.routes" :key="keyOf(r)" class="api" :class="{ picked:selected.has(keyOf(r)) }">
          <input type="checkbox" class="form-check-input" :checked="selected.has(keyOf(r))" :disabled="busy"
                 @change="toggle([r], $event.target.checked)">
          <span class="verb" :class="colors[r.method]">{{ r.method }}</span>
          <code>{{ r.fullPath }}</code>
          <small>{{ r.handler }}</small>
        </label>
      </section>
      <div v-if="!visible.length" class="py-4 text-center text-secondary" role="status">
        {{ lab.busy ? tr('불러오는 중…','Loading…') : search.trim() ? tr('검색 결과가 없습니다.','No matches.') : tr('추가할 API가 없습니다.','No APIs available.') }}
      </div>
    </div>

    <div class="d-flex align-items-center gap-2 flex-wrap">
      <span aria-live="polite" :class="total > 50 ? 'text-danger' : 'text-secondary'">
        {{ tr('컬렉션 요청','Collection requests') }} {{ total }} / 50
        <span v-if="total > 50">· {{ total - 50 }}{{ tr('개를 해제하세요.',' over the limit.') }}</span>
      </span>
      <button v-if="selected.size" class="btn btn-link btn-sm p-0" type="button" :disabled="busy"
              @click="selected.clear()">{{ tr('선택 해제','Clear selection') }}</button>
      <button class="btn btn-primary btn-sm ms-auto" type="submit" :disabled="!valid">
        <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>{{ tr('선택한 API 추가','Add selected APIs') }} ({{ count }})
      </button>
    </div>
    <small class="text-secondary">{{ tr('추가만으로 전송되지 않습니다. 요청값을 입력·저장한 뒤 순차 실행을 확인하세요.','Adding APIs sends nothing. Edit and save the inputs, then confirm the run.') }}</small>
  </form>
</template>

<style scoped>
.picker{display:grid;gap:.7rem;min-width:0;grid-template-columns:minmax(0,1fr);padding:1rem;margin-bottom:1rem;border:1px solid var(--bs-border-color);border-radius:.75rem;background:var(--bs-body-bg)}
.pick-fields{display:flex;gap:.65rem;flex-wrap:wrap}
.pick-fields label{flex:1 1 11rem;min-width:0;font-size:.8rem;font-weight:600}
.pick-fields input{margin-top:.3rem}
.pick-fields input[readonly]{background:var(--bs-tertiary-bg)}
.catalog{max-height:clamp(14rem,42vh,30rem);overflow:auto;overscroll-behavior:contain;scroll-padding-top:2.8rem;border:1px solid var(--bs-border-color);border-radius:.5rem}
.catalog label{display:flex;align-items:center;gap:.55rem;padding:.55rem .7rem;cursor:pointer;overflow-wrap:anywhere}
.catalog input{flex:none;margin:0;cursor:pointer}
.catalog label:focus-within{outline:2px solid var(--bs-primary);outline-offset:-2px}
.group-head{position:sticky;top:0;z-index:1;background:var(--bs-tertiary-bg);font-size:.8rem}
.group-head span,.group-head small{white-space:nowrap;color:var(--bs-secondary-color)}
.api{font-size:.8rem;border-top:1px solid var(--bs-border-color-translucent)}
.api:hover,.api.picked{background:rgba(37,99,235,.065)}
.api code{color:var(--bs-emphasis-color);font-size:.78rem;flex:1;min-width:0}
.api small{max-width:30%;color:var(--bs-secondary-color)}
.verb{flex:0 0 3.7rem;font-size:.66rem;text-align:center;font-weight:700;background:var(--bs-secondary-bg);border-radius:.28rem;padding:.15rem}
.read{color:var(--bs-success-text-emphasis);background:var(--bs-success-bg-subtle)}
.create{color:var(--bs-primary-text-emphasis);background:var(--bs-primary-bg-subtle)}
.write{color:var(--bs-warning-text-emphasis);background:var(--bs-warning-bg-subtle)}
.remove{color:var(--bs-danger-text-emphasis);background:var(--bs-danger-bg-subtle)}
@media(max-width:520px){.picker{padding:.65rem}.catalog label{padding:.5rem;gap:.35rem}.api{flex-wrap:wrap}.api small{flex-basis:100%;max-width:none;margin-left:5.25rem}}
</style>
