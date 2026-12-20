// One request (or one paired account + grant edit). No persistent UI state.
export async function accountTicket(required, locale) {
  if (!required) return {};
  const en = locale === 'en';
  const dialog = document.createElement('dialog');
  dialog.className = 'rounded shadow border p-4 bg-body text-body';
  const form = document.createElement('form');
  form.method = 'dialog';
  const label = document.createElement('label');
  label.textContent = en ? 'Approval ticket (e.g. CHG-123)' : '승인 번호 (예: CHG-123)';
  const input = document.createElement('input');
  Object.assign(input, { required:true, maxLength:23, pattern:'[A-Z]{2,10}-[0-9]{1,12}',
    autocomplete:'off', autofocus:true, spellcheck:false, className:'form-control mt-2' });
  label.append(input);
  const actions = document.createElement('div');
  actions.className = 'mt-3 d-flex justify-content-end gap-2';
  const cancel = document.createElement('button');
  Object.assign(cancel,{type:'button',className:'btn btn-outline-secondary',textContent:en?'Cancel':'취소'});
  cancel.onclick = () => dialog.close();
  const submit = document.createElement('button');
  Object.assign(submit,{type:'submit',value:'ok',className:'btn btn-primary',textContent:en?'Continue':'계속'});
  actions.append(cancel,submit);
  form.append(label,actions);
  dialog.append(form);
  document.body.append(dialog);
  try {
    const closed = new Promise(resolve => dialog.addEventListener('close',resolve,{once:true}));
    dialog.showModal();
    await closed;
    return dialog.returnValue==='ok' && input.checkValidity()
      ? {headers:{'X-Approval-Ticket':input.value}} : null;
  } finally {
    input.value = '';
    dialog.remove();
  }
}
