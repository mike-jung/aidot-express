// Both clients use the same request runner. A preview never submits an API call.
export const vueApp = String.raw`<script setup>
import { onBeforeUnmount, ref } from 'vue';
import plan from './steps.json';
import { run } from './run.js';
import labels from './labels.json';

const values = ref({});
const rows = ref([]);
const busy = ref(false);
let active;

async function submit() {
  if (active) return;
  active = new AbortController();
  rows.value = [];
  busy.value = true;
  try {
    await run({ ...values.value }, active.signal, row => rows.value.push(row));
  } finally {
    active = null;
    busy.value = false;
  }
}

function stop() { active?.abort(); }
onBeforeUnmount(stop);
</script>

<template>
  <main>
    <header>
      <b>{{ labels.stack }}</b>
      <h1>{{ labels.title }}</h1>
      <p>{{ labels.note }}</p>
    </header>
    <form @submit.prevent="submit" autocomplete="off">
      <section v-if="plan.inputs.length">
        <label v-for="entry in plan.inputs" :key="entry.key">
          {{ entry.label }}
          <input v-model="values[entry.key]" :type="entry.mask ? 'password' : 'text'"
                 :placeholder="entry.kind" :name="entry.key" required :disabled="busy" />
        </label>
      </section>
      <nav>
        <button v-if="busy" type="button" @click="stop">{{ labels.cancel }}</button>
        <button v-else type="submit">{{ labels.send }}</button>
        <span aria-live="polite">{{ rows.filter(r => r.ok).length }} / {{ plan.steps.length }} {{ labels.pass }}</span>
      </nav>
    </form>
    <ol>
      <li v-for="(step,i) in plan.steps" :key="i">
        <span>{{ i + 1 }}. <strong>{{ step.method }}</strong> {{ step.path }}</span>
        <output v-if="rows[i]" :class="rows[i].ok ? 'ok' : 'error'">
          {{ rows[i].status || '' }} {{ rows[i].ok ? labels.pass : labels.fail }}
        </output>
      </li>
    </ol>
  </main>
</template>
`;

export const reactApp = String.raw`import { useEffect, useRef, useState } from 'react';
import plan from './steps.json';
import { run } from './run.js';
import labels from './labels.json';

export default function App() {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const active = useRef(null);

  useEffect(() => () => active.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    if (active.current) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    active.current = new AbortController();
    setRows([]);
    setBusy(true);
    try {
      await run(values, active.current.signal, row => setRows(prev => [...prev, row]));
    } finally {
      active.current = null;
      setBusy(false);
    }
  }

  return (
    <main>
      <header>
        <b>{labels.stack}</b>
        <h1>{labels.title}</h1>
        <p>{labels.note}</p>
      </header>
      <form onSubmit={submit} autoComplete="off">
        {plan.inputs.length > 0 && (
          <section>
            {plan.inputs.map(entry => (
              <label key={entry.key}>
                {entry.label}
                <input type={entry.mask ? 'password' : 'text'} name={entry.key}
                       placeholder={entry.kind} required disabled={busy} />
              </label>
            ))}
          </section>
        )}
        <nav>
          {busy
            ? <button type="button" onClick={() => active.current?.abort()}>{labels.cancel}</button>
            : <button type="submit">{labels.send}</button>}
          <span aria-live="polite">{rows.filter(r => r.ok).length} / {plan.steps.length} {labels.pass}</span>
        </nav>
      </form>
      <ol>
        {plan.steps.map((step,i) => (
          <li key={i}>
            <span>{i + 1}. <strong>{step.method}</strong> {step.path}</span>
            {rows[i] && (
              <output className={rows[i].ok ? 'ok' : 'error'}>
                {rows[i].status || ''} {rows[i].ok ? labels.pass : labels.fail}
              </output>
            )}
          </li>
        ))}
      </ol>
    </main>
  );
}
`;

export const style = String.raw`* { box-sizing: border-box; }
body { margin: 0; background: #f3f6fb; color: #182a48; font: 16px/1.6 system-ui, sans-serif; }
main { width: min(780px, 94%); margin: min(6vw, 56px) auto; }
header, form, ol { background: white; padding: clamp(16px,4vw,32px); margin: 0; }
header { background: #132d57; color: white; border-radius: 16px 16px 0 0; }
b { color:#a6ccff; font-size: 14px; }
h1 { margin: 4px 0; font-size: clamp(23px,4vw,30px); }
p { margin: 0; color: #e7edfc; }
section { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(220px,100%),1fr)); gap: 14px; margin-bottom: 22px; }
label { font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
input, button { padding: 9px 16px; font: inherit; border-radius: 8px; }
input { display: block; width:100%; margin-top: 5px; font-weight: 400; border:1px solid #bccaeb; }
button { cursor:pointer; background:#1654cb; border:0; color:white; font-weight:600; }
button:hover { background:#10398a; }
nav, li { display:flex; align-items:center; justify-content: space-between; flex-wrap:wrap; gap:12px; }
ol { padding-top:0; border-radius:0 0 16px 16px; }
li { border-top:1px solid #dce3f3; padding:12px 0; overflow-wrap:anywhere; }
strong { color:#1550b8; }
output { font-weight:600; }
.ok { color:#007347; }
.error { color:#b52828; }
`;

