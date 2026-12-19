import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { coverageFilter, readChecklist } from '../src/ui/coverage.mjs';
import { messages } from '../src/ui/messages.mjs';
import { profile, saveProfile } from '../src/profiles.mjs';

function row(label, status = 'pending', note = '') {
  const controls = [{value: label}, {value: status}, {value: note}];
  const fieldset = {
    querySelector: () => controls[1],
    querySelectorAll: () => controls,
    contains: target => controls.includes(target)
  };
  for (const control of controls) {
    control.closest = () => fieldset;
    control.matches = selector => selector === 'select' && control === controls[1];
  }
  return fieldset;
}

function editor(children) {
  const listeners = {};
  const items = {children, addEventListener(type, handler) { listeners[type] = handler; }};
  const toggle = new EventTarget();
  const counts = {};
  const filter = coverageFilter(items, toggle, counts, messages);
  filter.reset();
  function check(value) {
    toggle.checked = value;
    toggle.dispatchEvent(new Event('change'));
  }
  return {items, toggle, counts, filter, listeners, check};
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
