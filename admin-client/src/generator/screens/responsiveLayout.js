import { appendWidth, removeWidth, createRow, createWidget, validateWidths } from './compositeSchema.js';

const valid = w => Number.isInteger(w) && w >= 1 && w <= 12;
export function spanFor(row, i, device) {
  const override = row.responsive?.[device]?.[i];
  if (device !== 'desktop' && valid(override)) return override;
  return device === 'mobile' || !valid(row.widths?.[i]) ? 12 : row.widths[i];
}

// The canvas, both previews and both export targets use the same breakpoints.
export function columnClasses(row, i) {
  const desktop = spanFor(row, i, 'desktop');
  const tablet = spanFor(row, i, 'tablet');
  const mobile = spanFor(row, i, 'mobile');
  return [mobile === 12 ? '' : 'col-' + mobile, 'col-md-' + tablet,
    tablet !== desktop ? 'col-lg-' + desktop : ''].filter(Boolean).join(' ');
}

export function gridGap(value) {
  const px = Number.isFinite(value) ? Math.max(0, Math.min(240, value)) : 16;
  return '--bs-gutter-x:' + px + 'px;--bs-gutter-y:' + px + 'px';
}

function take(row, indices, widths, fresh = false) {
  const widgets = indices.map(i => row.widgets[i] ?? createWidget());
  const next = fresh ? { ...row, id: createRow().id } : { ...row };
  const responsive = {};
  for (const device of ['mobile','tablet']) {
    if (row.responsive?.[device]) {
      responsive[device] = indices.map(i => row.responsive[device][i] ?? null);
    }
  }
  return { ...next, widgets, widths, responsive };
}

export function distribute(n) {
  return Array.from({length:n}, (_,i)=>Math.floor(12/n) + (i < 12 % n ? 1 : 0));
}

// Reflow, don't discard. All source IDs survive a reduction in the column count.
export function resizeRow(rows,id,widths) {
  if (!validateWidths(widths)) return rows;
  return rows.flatMap(row => {
    if (row.id !== id) return [row];
    const base = take(row, widths.map((_,i) => i), [...widths]);
    const remaining = row.widgets.map((_,i) => i).slice(widths.length);
    const result = [base];
    while (remaining.length) {
      const indices = remaining.splice(0,widths.length);
      result.push(take(row, indices, indices.length===widths.length?[...widths]:distribute(indices.length),true));
    }
    return result;
  });
}

function change(row, widgets, widths, from, moved) {
  const responsive={};
  for (const device of ['mobile','tablet']) {
    const sizes = widgets.map(w => {
      const r = w === moved ? from : row;
      return r?.responsive?.[device]?.[r.widgets.indexOf(w)] ?? null;
    });
    if (sizes.some(valid)) responsive[device]=sizes;
  }
  return { ...row, widths, widgets, responsive };
}

export function relocate(rows, widgetId, targetId, beforeId) {
  const from = rows.find(r=>r.widgets.some(w=>w.id===widgetId));
  const to = rows.find(r=>r.id===targetId);
  if (!from || !to || widgetId===beforeId || (from!==to && to.widgets.length>=12)) return rows;
  const source = from.widgets.findIndex(w=>w.id===widgetId);
  const item = from.widgets[source];
  const rest = from.widgets.filter(w=>w!==item);
  const target = from===to ? [...rest] : [...to.widgets];
  const at = beforeId == null ? target.length : target.findIndex(w=>w.id===beforeId);
  if (at<0) return rows;
  const sizes = from===to ? from.widths.filter((_,i)=>i!==source) : appendWidth(to.widths);
  const width = from===to ? from.widths[source] : sizes.pop();
  sizes.splice(at,0,width);
  target.splice(at,0,item);
  return rows.flatMap(row => {
    if (row===to) return [change(row,target,sizes,from,item)];
    if (row!==from) return [row];
    return rest.length ? [change(row,rest,removeWidth(from.widths,source))] : [];
  });
}

export function keepOverrides(before,after) {
  return change(before,after.widgets,after.widths);
}

export function cloneRow(row,widgetId=null) {
  const copy=JSON.parse(JSON.stringify(row));
  const indices=copy.widgets.flatMap((w,i)=>widgetId==null || widgetId===w.id ? [i] : []);
  if(!indices.length)throw new Error('Widget not found');
  const next=take(copy,indices,widgetId==null ? copy.widths : [12],true);
  for (const widget of next.widgets) widget.id=createWidget().id;
  return next;
}

