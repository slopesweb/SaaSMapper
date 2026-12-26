export const statuses = ['pending', 'captured', 'skipped', 'unavailable'];

export function readChecklist(items) {
  // Filtering affects visibility only. Save every row in its original order.
  return Array.from(items.children, row => {
    const [title, state, note, evidence] = row.querySelectorAll('input, select');
    return {label: title.value, status: state.value, note: note.value,
      ...(evidence?.value ? {captureId: evidence.value} : {})};
  });
}

export function coverageFilter({items, pending, unlinked, counts, messages, hasCapture}) {
  function matches(row, status) {
    if (pending.checked) return status === 'pending';
    if (!unlinked.checked) return true;
    if (status !== 'captured') return false;
    const [, evidence] = row.querySelectorAll('select');
    return !evidence.value || !hasCapture(evidence.value);
  }

  function render(editing) {
    const totals = Object.fromEntries(statuses.map(status => [status, 0]));
    let matched = 0;
    for (const row of items.children) {
      const status = row.querySelector('select').value;
      totals[status]++;
      const match = matches(row, status);
      if (match) matched++;
      row.hidden = !match && row !== editing;
    }
    if (unlinked.checked) {
      counts.textContent = messages.evidenceReview(matched);
    } else if (pending.checked && !totals.pending) {
      counts.textContent = messages.noPending;
    } else {
      counts.textContent = statuses.map(status => `${messages[status]}: ${totals[status]}`).join(' · ');
    }
  }

  function reset() {
    pending.checked = unlinked.checked = false;
    render();
  }

  for (const [active, other] of [[pending, unlinked], [unlinked, pending]]) {
    active.addEventListener('change', () => {
      if (active.checked) other.checked = false;
      render();
    });
  }
  // Allow keyboard users to finish the note before hiding a changed row.
  items.addEventListener('change', event => {
    if (event.target.matches('select')) render(event.target.closest('fieldset'));
  });
  items.addEventListener('focusout', event => {
    const row = event.target.closest('fieldset');
    if (!row || row.contains(event.relatedTarget)) return;
    if (matches(row, row.querySelector('select').value)) return;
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
