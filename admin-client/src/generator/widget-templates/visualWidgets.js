/**
 * 미리보기와 배포 프로젝트가 같은 그리기 코드를 사용한다.
 * 입력한 텍스트를 HTML로 해석하지 않고 Vue 가상 DOM의 자식으로 전달한다.
 */
import { camel, escapeAttr, extractResourceName } from '../screens/helpers.js';

export const CALENDAR_LOGIC = String.raw`
// YYYY-MM-DD의 일자는 서버가 제공한 표기 그대로 유지한다. UTC 변환으로 하루가 밀리지 않는다.
function calendarMonth(rows, config, selected) {
  const now = new Date();
  const current = now.getFullYear() * 12 + now.getMonth();
  const events = new Map();
  for (const row of rows) {
    const input = String(row?.[config.dateField || 'date'] || '');
    const match = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T]|$)/.exec(input);
    if (!match) continue;
    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) continue;
    const key = year * 12 + month - 1;
    if (!events.has(key)) events.set(key, new Map());
    const days = events.get(key);
    if (!days.has(day)) days.set(day, []);
    days.get(day).push({ row, label: String(row[config.labelField || 'title'] ?? row.name ?? day) });
  }
  const start = events.has(current) || !events.size ? current : Math.min(...events.keys());
  const key = selected ?? start;
  const year = Math.floor(key / 12);
  const month = key - year * 12;
  const offset = new Date(year, month, 1).getDay();
  const last = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: Math.ceil((last + offset) / 7) * 7 }, (_, i) => {
    const day = i - offset + 1;
    return day < 1 || day > last ? null : {
      day, today: key === current && day === now.getDate(),
      events: events.get(key)?.get(day) || [],
    };
  });
  const title = new Intl.DateTimeFormat(globalThis.document?.documentElement?.lang || 'ko', {
    year: 'numeric', month: 'long',
  }).format(new Date(year, month, 1));
  return { key, title, days };
}
`;

const graphics = String.raw`
// HTML 태그·스크립트 삽입 없이 제목, 목록, 굵은 글씨를 처리한다.
function markdown(body) {
  return String(body || '').split(/\r?\n/).map(line => {
    const heading = /^(#{1,4})\s+/.exec(line);
    const bullet = /^[-*]\s+/.test(line);
    const text = line.replace(/^(?:#{1,4}|[-*])\s+/, '');
    const segments = text.split(/(\*\*[^*]+\*\*)/).map(s =>
      s.startsWith('**') && s.endsWith('**') ? h('strong', s.slice(2, -2)) : s);
    if (bullet) segments.unshift('• ');
    return h(heading ? 'h' + (heading[1].length + 1) : 'p', { class: 'mb-2' }, segments);
  });
}

function chart(rows, config, title) {
  const keys = Object.keys(rows[0] || {});
  const label = config.labelField || keys.find(k => typeof rows[0]?.[k] === 'string');
  const amount = config.valueField || keys.find(k => k !== 'id' && typeof rows[0]?.[k] === 'number') || keys[1];
  const palette = ['#315bb9', '#168b97', '#d56934', '#8752b5', '#db9e17', '#9b4372'];
  const values = rows.map((row, index) => {
    const number = Number(row?.[amount]);
    return { text: String(row?.[label] ?? index + 1), number: Number.isFinite(number) ? number : 0,
      color: palette[index % palette.length] };
  });
  const pieces = [];
  const round = ['pie', 'doughnut'].includes(config.chartType);
  if (round) {
    const total = values.reduce((sum, v) => sum + Math.max(v.number, 0), 0) || 1;
    const radius = config.chartType === 'pie' ? 44 : 68;
    let start = 0;
    for (const item of values) {
      const size = Math.max(item.number, 0) * 100 / total;
      pieces.push(h('circle', { cx: 180, cy: 96, r: radius, fill: 'none', stroke: item.color,
        'stroke-width': (88 - radius) * 2, pathLength: 100,
        'stroke-dasharray': size + ' ' + (100 - size), 'stroke-dashoffset': -start,
        transform: 'rotate(-90 180 96)' }, [h('title', item.text + ' ' + item.number)]));
      start += size;
    }
  } else {
    const low = values.reduce((n, v) => Math.min(n, v.number), 0);
    const high = values.reduce((n, v) => Math.max(n, v.number), 0);
    const y = n => 180 - (n - low) / (high - low || 1) * 164;
    const x = i => 10 + (i + 0.5) * 340 / values.length;
    const width = Math.min(45, 240 / values.length);
    const line = config.chartType === 'line';
    pieces.push(h('line', { x1: 6, x2: 354, y1: y(0), y2: y(0), stroke: '#c9d2e4' }));
    if (line) pieces.push(h('polyline', { points: values.map((v, i) => x(i) + ',' + y(v.number)).join(' '),
      fill: 'none', stroke: '#305cb3', 'stroke-width': 2 }));
    values.forEach((v, i) => {
      const shape = line ? { cx: x(i), cy: y(v.number), r: 4 } :
        { x: x(i) - width / 2, y: Math.min(y(0), y(v.number)), width,
          height: Math.abs(y(0) - y(v.number)), rx: 3 };
      pieces.push(h(line ? 'circle' : 'rect', { ...shape, fill: v.color }, [h('title', v.text + ' ' + v.number)]));
    });
  }
  return [
    h('svg', { viewBox: '0 0 360 192', role: 'img', 'aria-label': title || amount, width: '100%', height: 220 }, pieces),
    h('ul', { class: 'list-unstyled d-flex flex-wrap gap-3 small mb-0' }, values.map(v =>
      h('li', [h('span', { style: { color: v.color } }, '● '), v.text + ' ' + v.number.toLocaleString()]))),
  ];
}

function imageAddress(value) {
  const url = String(value || '');
  return /^(?:https?:\/\/|\/(?!\/)|(?:\.\/)?assets\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(url) && !url.includes('\\')
    ? url : null;
}
`;

const setupBody = String.raw`
    const month = ref(null);
    const tr = (ko, en) => document.documentElement.lang === 'en' ? en : ko;
    function item(row, label) {
      return props.rowClickable
        ? h('button', { type: 'button', class: 'btn btn-link text-start p-0', onClick: () => emit('row-click', row) }, label)
        : h('span', label);
    }
    function calendar(rows, config) {
      const model = calendarMonth(rows, config, month.value);
      const button = (delta, text, label) => h('button', {
        type: 'button', class: 'btn btn-sm btn-outline-secondary', 'aria-label': label,
        onClick: () => { month.value = model.key + delta; },
      }, text);
      const weekdays = tr('일 월 화 수 목 금 토', 'Sun Mon Tue Wed Thu Fri Sat').split(' ');
      return [
        h('div', { class: 'd-flex justify-content-between align-items-center mb-2' }, [
          button(-1, '‹', tr('이전 달', 'Previous month')),
          h('strong', { 'aria-live': 'polite' }, model.title),
          button(1, '›', tr('다음 달', 'Next month')),
        ]),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' } }, [
          ...weekdays.map(day => h('div', { class: 'text-center small text-muted py-1' }, day)),
          ...model.days.map(cell => h('div', { class: 'border-top p-1 small',
            style: { minHeight: '3.6rem', overflowWrap: 'anywhere' } }, !cell ? [] : [
              h('span', { class: cell.today ? 'badge text-bg-primary' : '' }, String(cell.day)),
              ...cell.events.map(event => h('div', { class: 'rounded bg-primary-subtle mt-1 p-1' }, [item(event.row, event.label)])),
            ])),
        ]),
      ];
    }

    function content() {
      const config = props.config || {};
      const value = primary.value;
      const rows = Array.isArray(records.value) ? records.value : [];
      if (props.kind === 'markdown') return markdown(config.body);
      if (props.kind === 'image') {
        const src = imageAddress(config.src || config.url || value);
        const alt = config.alt || props.title || '';
        return src ? [h('img', { class: 'img-fluid', src, alt, referrerpolicy: 'no-referrer', loading: 'lazy' })] : [alt];
      }
      if (props.kind === 'progress') {
        const max = Math.max(1, Number(config.max) || 100);
        return [h('progress', { max, value: Number(value) || 0, class: 'w-100', 'aria-label': props.title }),
          (value ?? 0) + ' / ' + max];
      }
      if (props.kind === 'calendar') return calendar(rows, config);
      if (!rows.length) return [h('span', { class: 'text-muted' }, tr('데이터가 없습니다.', 'No data.'))];
      if (props.kind === 'chart') return chart(rows, config, props.title);
      return [h('ol', { class: 'border-start ps-4 mb-0' }, rows.map(row => {
        const when = row?.[config.timeField || 'date'];
        const label = String(row?.[config.labelField || 'title'] ?? row?.name ?? JSON.stringify(row));
        return h('li', { class: 'py-1' }, [
          when ? h('time', { class: 'd-block small text-secondary' }, String(when)) : null,
          item(row, label),
        ]);
      }))];
    }

    return () => h('article', { class: 'card h-100' }, [
      h('div', { class: 'card-body', style: { overflowWrap: 'anywhere' } }, [
        props.title ? h('h3', { class: 'h6 mb-3' }, props.title) : null,
        error.value ? h('p', { role: 'alert', class: 'text-danger' }, error.value)
          : loading.value ? h('p', { role: 'status' }, tr('불러오는 중…', 'Loading…')) : content(),
      ]),
    ]);
`;

const props = String.raw`  props: ['kind','config','title','rows','value','loading','error','endpoint','widgetId','rowClickable','source'],
  emits: ['row-click'],
  setup(props, { emit }) {`;

export const visualSfc = `<script setup>
import { h, ref, computed } from 'vue';
defineOptions({ inheritAttrs: false });
${CALENDAR_LOGIC}
${graphics}
const VisualContent = {
${props}
    const primary = computed(() => props.value);
    const records = computed(() => props.rows);
    const error = computed(() => props.error);
    const loading = computed(() => props.loading);
${setupBody}
  },
};
</script>

<template>
  <VisualContent v-bind="$attrs" />
</template>
`;

// 단일 화면, 전체 앱 미리보기가 공통으로 쓰는 데이터 연결. 변경 요청은 자동으로 전송하지 않는다.
export const visualPreview = `
${CALENDAR_LOGIC}
${graphics}
const VisualWidget = {
${props}
    const ctx = useRowContext();
    const loading = ref(false);
    const error = ref('');
    const result = ref(null);
    const records = computed(() => previewRows(result.value?.rows || props.rows || []));
    const primary = computed(() => {
      if (!result.value) return props.value;
      const { rows, data } = result.value;
      const source = props.source || {};
      const state = source.stateName === 'rows' ? rows
        : source.stateName === 'total' ? result.value.total : rows[0] ?? data;
      if (source.type !== 'storeCompute') return state;
      const numbers = rows.map(row => Number(row?.[source.field]) || 0);
      switch (source.op) {
        case 'pluck': return state?.[source.field];
        case 'filterCount': return rows.filter(row => String(row?.[source.field]) === String(source.value)).length;
        case 'min': return numbers.length ? numbers.reduce((a,b) => Math.min(a,b)) : 0;
        case 'max': return numbers.length ? numbers.reduce((a,b) => Math.max(a,b)) : 0;
        case 'sum': return numbers.reduce((a,b) => a+b, 0);
        case 'avg': return numbers.reduce((a,b) => a+b, 0) / (numbers.length || 1);
        default: return rows.length;
      }
    });
    if (props.endpoint?.path && String(props.endpoint.method || 'GET').toUpperCase() === 'GET') {
      watch(() => [JSON.stringify(ctx?.params), ctx?.refreshTokens[props.widgetId], __previewNav.version],
        async (_, __, cleanup) => {
          let current = true;
          cleanup(() => { current = false; });
          error.value = '';
          loading.value = true;
          try {
            const data = await fetchEndpoint(props.endpoint, {}, ctx);
            if (current) result.value = { ...resolveRows(data, props.endpoint.resultKey), data };
          } catch (cause) {
            if (current && cause.code !== INPUT_PENDING) error.value = cause.message;
          } finally {
            if (current) loading.value = false;
          }
        }, { immediate: true });
    }
${setupBody}
  },
};
`;

const visualKinds = new Set(['chart', 'timeline', 'calendar', 'progress', 'image', 'markdown']);
export function visualMarkup(widget, { rows = '[]', value = 'null', endpoint, click = '', state = '' }) {
  if (!visualKinds.has(widget.kind)) return '';
  const encode = value => escapeAttr(JSON.stringify(value || {}));
  const data = endpoint ? `:endpoint="${endpoint}" :source="${encode(widget.source)}"` :
    `:rows="${escapeAttr(rows)}" :value="${escapeAttr(value)}"`;
  return `<VisualWidget kind="${widget.kind}" title="${escapeAttr(widget.title)}" widget-id="${escapeAttr(widget.id)}" :config="${encode(widget.config)}" ${data}${state}${click} />`;
}

// 파생 위젯은 목록과 같은 조회 주소에 연결한다.
export function previewSource(widget, screens) {
  const source = widget.source;
  if (!visualKinds.has(widget.kind) || !source?.resourceKey) return source;
  return screens.flatMap(sc => sc.rows || []).flatMap(row => row.widgets || [])
    .map(w => w.source).find(s => s?.type === 'endpoint' && s.path &&
      String(s.method || 'GET').toUpperCase() === 'GET' && !/[{:]/.test(s.path) &&
      camel(extractResourceName(s.path)) === camel(source.resourceKey)) || source;
}

export function previewClick(widget, button = false) {
  const action = widget.onRowClick;
  if (action?.action !== 'navigate' || !action.target) return '';
  const literal = v => "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/[\n\r]/g, ' ') + "'";
  const pairs = Object.entries(action.params || {})
    .filter(([key]) => /^[A-Za-z_]\w*$/.test(key) && key !== '__proto__')
    .map(([key, v]) => key + ': ' + literal(v)).join(', ');
  const call = '__previewNavigate(' + literal(action.target) + ', { ' + pairs + ' }, ' + (button ? 'null' : 'row') + ')';
  const safe = call.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  return button ? ` @click="${safe}"` : ` :row-clickable="true" @row-click="(row) => ${safe}"`;
}

export function searchInput(widget) {
  const hint = escapeAttr(widget.config?.placeholder || '검색');
  return `<input type="search" class="form-control" aria-label="${escapeAttr(widget.title) || hint}" placeholder="${hint}" v-model="screenSearch" />`;
}

export function previewVisual(widget, endpoint, binding = {}) {
  if (widget.kind === 'search') return searchInput(widget);
  if (widget.kind === 'button') {
    const label = escapeAttr(JSON.stringify(String(widget.title || widget.config?.label || '버튼')));
    const variant = escapeAttr(widget.config?.variant || 'primary');
    const action = previewClick(widget, true) || (endpoint ? ` @click="runButton(${endpoint})"` : '');
    return `<button type="button" class="btn btn-${variant}"${action} v-text="${label}"></button>`;
  }
  return visualMarkup(widget, { endpoint, value: binding.primary, rows: binding.rowsExpr, click: previewClick(widget) });
}
