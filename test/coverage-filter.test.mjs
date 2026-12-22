import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { coverageFilter, readChecklist } from '../src/ui/coverage.mjs';
import { messages } from '../src/ui/messages.mjs';
import { profile, saveProfile } from '../src/profiles.mjs';

function row(label, status = 'pending', note = '', captureId = '') {
  const controls = [{value: label}, {value: status}, {value: note}];
  const evidence = {value: captureId};
  const fieldset = {
    querySelector: () => controls[1],
    querySelectorAll: selector => selector === 'select' ? [controls[1], evidence] : [...controls, evidence],
    contains: target => controls.includes(target) || target === evidence
  };
  for (const control of [...controls, evidence]) {
    control.closest = () => fieldset;
    control.matches = selector => selector === 'select' && (control === controls[1] || control === evidence);
  }
  return fieldset;
}

function editor(children, ids = new Set()) {
  const listeners = {};
  const items = {children, addEventListener(type, handler) { listeners[type] = handler; }};
  const toggle = new EventTarget();
  const counts = {};
  const unlinked = new EventTarget();
  const filter = coverageFilter({
    items, pending: toggle, unlinked, counts, messages, hasCapture: id => ids.has(id)
  });
  filter.reset();
  function check(value) {
    toggle.checked = value;
    toggle.dispatchEvent(new Event('change'));
  }
  function review(value) {
    unlinked.checked = value;
    unlinked.dispatchEvent(new Event('change'));
  }
  return {items, toggle, unlinked, counts, filter, listeners, check, review};
}

test('filtering and saving preserve order, duplicate labels, edits and all four states', async t => {
  const root = await mkdtemp(join(tmpdir(), 'pending-test-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const rows = [row('A', 'captured'), row('A'), row('B', 'skipped', 'Outside scope'),
    row('C', 'unavailable', 'Demo limit'), row('Revisão')];
  const {items, check, filter, counts} = editor(rows);
  assert.ok(rows.every(item => !item.hidden));
  rows[0].querySelectorAll()[2].value = 'Draft';
  const before = readChecklist(items);
  check(true);
  assert.deepEqual(rows.map(item => item.hidden), [true, false, true, true, false]);
  assert.equal(counts.textContent, 'Pending: 2 · Captured: 1 · Skipped: 1 · Unavailable: 1');
  rows[1].querySelectorAll()[0].value = 'Edited';
  before[1].label = 'Edited';
  await saveProfile(root, 'demo', {name: 'Demo', checklist: readChecklist(items)});
  assert.deepEqual((await profile(root, 'demo')).checklist, before);
  check(false);
  assert.ok(rows.every(item => !item.hidden));
  check(true);
  filter.reset();
  assert.ok(rows.every(item => !item.hidden));
});

test('empty feedback updates on add, status change, focus leaving the row and removal', () => {
  const rows = [];
  const {check, filter, counts, listeners} = editor(rows);
  check(true);
  assert.equal(counts.textContent, messages.noPending);
  rows.push(row('Review'));
  filter.render();
  assert.match(counts.textContent, /Pending: 1/);
  const [, state, note] = rows[0].querySelectorAll();
  state.value = 'skipped';
  listeners.change({target: state});
  listeners.focusout({target: state, relatedTarget: note});
  assert.equal(rows[0].hidden, false);
  note.value = 'Outside scope';
  listeners.focusout({target: note, relatedTarget: null});
  assert.equal(rows[0].hidden, true);
  assert.equal(counts.textContent, messages.noPending);
  rows.push(row('Another'));
  filter.render();
  assert.equal(rows[1].hidden, false);
  rows.pop();
  filter.render();
  assert.equal(counts.textContent, messages.noPending);
});

test('invalid hidden fields become focusable for native validation', () => {
  const skipped = row('Review', 'skipped');
  const {check, toggle, listeners} = editor([skipped]);
  check(true);
  assert.ok(skipped.hidden);
  listeners.invalid({target: skipped.querySelectorAll()[2]});
  assert.equal(toggle.checked, false);
  assert.equal(skipped.hidden, false);
});

test('a pressed save button stays in place until click dispatch', () => {
  const rowInProgress = row('Review');
  const {items, check, listeners} = editor([rowInProgress]);
  items.ownerDocument = new EventTarget();
  check(true);
  const state = rowInProgress.querySelector('select');
  state.value = 'captured';
  listeners.change({target: state});
  listeners.focusout({target: state, relatedTarget: {matches: selector => selector === ':active'}});
  assert.equal(rowInProgress.hidden, false);
  items.ownerDocument.dispatchEvent(new Event('click'));
  assert.equal(rowInProgress.hidden, true);
});

test('evidence review includes only captured rows without a current record and preserves every draft', () => {
  const rows = [
    row('Same', 'captured', 'Linked', 'local'), row('Same', 'captured', 'Legacy'),
    row('Stale', 'captured', '', 'missing'), row('Pending'),
    row('Skipped', 'skipped', 'Outside scope'), row('Unavailable', 'unavailable', 'Demo')
  ];
  const {review, counts, check, toggle, unlinked, filter} = editor(rows, new Set(['local']));
  const before = readChecklist({children: rows});
  check(true);
  review(true);
  assert.equal(toggle.checked, false);
  assert.deepEqual(rows.map(item => item.hidden), [true, false, false, true, true, true]);
  assert.equal(counts.textContent, messages.evidenceReview(2));
  check(true);
  assert.equal(unlinked.checked, false);
  assert.deepEqual(rows.map(item => item.hidden), [true, true, true, false, true, true]);
  review(true);
  review(false);
  assert.ok(rows.every(item => !item.hidden));
  review(true);
  filter.reset();
  assert.equal(unlinked.checked, false);
  assert.ok(rows.every(item => !item.hidden));
  assert.deepEqual(readChecklist({children: rows}), before);
});

test('link changes update the count immediately and keep focus inside the edited row until exit', () => {
  const draft = row('Review', 'captured');
  const {review, counts, listeners} = editor([draft], new Set(['local']));
  const [state, evidence] = draft.querySelectorAll('select');
  review(true);
  evidence.value = 'local';
  listeners.change({target: evidence});
  assert.equal(counts.textContent, messages.evidenceReview(0));
  listeners.focusout({target: evidence, relatedTarget: state});
  assert.equal(draft.hidden, false);
  evidence.value = '';
  listeners.change({target: evidence});
  assert.equal(counts.textContent, messages.evidenceReview(1));
  state.value = 'pending';
  listeners.change({target: state});
  listeners.focusout({target: state, relatedTarget: null});
  assert.equal(draft.hidden, true);
  assert.equal(counts.textContent, messages.evidenceReview(0));
});

test('review rechecks record availability and reveals invalid fields even with zero matches', () => {
  const ids = new Set();
  const captured = row('Review', 'captured', '', 'record');
  const skipped = row('Reason required', 'skipped');
  const {review, counts, filter, unlinked, listeners} = editor([captured, skipped], ids);
  review(true);
  assert.equal(captured.hidden, false);
  ids.add('record');
  filter.render();
  assert.equal(captured.hidden, true);
  assert.equal(counts.textContent, messages.evidenceReview(0));
  listeners.invalid({target: skipped.querySelectorAll()[2]});
  assert.equal(unlinked.checked, false);
  assert.equal(skipped.hidden, false);
});
