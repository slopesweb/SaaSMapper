export const statuses = ['pending', 'captured', 'skipped', 'unavailable'];

export function readChecklist(items) {
  // Filtering affects visibility only. Save every row in its original order.
  return Array.from(items.children, row => {
    const [title, state, note, evidence] = row.querySelectorAll('input, select');
    return {label: title.value, status: state.value, note: note.value,
      ...(evidence?.value ? {captureId: evidence.value} : {})};
  });
}

export function coverageFilter(items, toggle, counts, messages) {
  function render(editing) {
    const totals = Object.fromEntries(statuses.map(status => [status, 0]));
    for (const row of items.children) {
      const status = row.querySelector('select').value;
      totals[status]++;
      row.hidden = toggle.checked && status !== 'pending' && row !== editing;
    }
    counts.textContent = toggle.checked && !totals.pending
      ? messages.noPending
      : statuses.map(status => `${messages[status]}: ${totals[status]}`).join(' · ');
  }

  function reset() {
    toggle.checked = false;
    render();
  }

  toggle.addEventListener('change', () => render());
  // Allow keyboard users to finish the note before hiding a changed row.
  items.addEventListener('change', event => {
    if (event.target.matches('select')) render(event.target.closest('fieldset'));
  });
  items.addEventListener('focusout', event => {
    const row = event.target.closest('fieldset');
    if (!toggle.checked || !row || row.contains(event.relatedTarget)) return;
    if (row.querySelector('select').value === 'pending') return;
    // Avoid moving a pressed button (such as Save) before its click fires.
    if (event.relatedTarget?.matches(':active')) {
      items.ownerDocument.addEventListener('click', () => render(), {once: true, capture: true});
    } else {
      row.hidden = true;
    }
  });
  // A hidden required input must become focusable before native validation.
  items.addEventListener('invalid', event => {
    if (event.target.closest('fieldset').hidden) reset();
  }, true);
  return {render, reset};
}
