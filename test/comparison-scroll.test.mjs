import assert from 'node:assert/strict';
import test from 'node:test';
import { comparisonScroll } from '../src/ui/comparison-scroll.mjs';

function pane(range, top = 0) {
  let position = top;
  const region = Object.assign(new EventTarget(), {
    firstElementChild: new EventTarget(), scrollHeight: range + 200, clientHeight: 200,
    move(value) {
      this.scrollTop = value;
      this.dispatchEvent(new Event('scroll'));
    }
  });
  return Object.defineProperty(region, 'scrollTop', {
    get: () => position, set: value => { position = Math.round(value); }
  });
}

function setup(t, ...panes) {
  const toggle = new EventTarget();
  const watched = new Set();
  let resize;
  const previous = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(callback) { resize = callback; }
    observe(target) { watched.add(target); }
    disconnect() { watched.clear(); }
  };
  t.after(() => {
    if (previous) globalThis.ResizeObserver = previous;
    else delete globalThis.ResizeObserver;
  });
  const disconnect = comparisonScroll(toggle, panes);
  function check(value) {
    toggle.checked = value;
    toggle.dispatchEvent(new Event('change'));
  }
  return {toggle, resize, check, disconnect, watched};
}

test('activation follows the left position and either pane can drive unequal ranges', t => {
  const left = pane(300, 75), right = pane(1000, 900);
  const {toggle, check} = setup(t, left, right);
  assert.equal(toggle.disabled, false);
  assert.equal(toggle.checked, false);
  assert.equal(right.scrollTop, 900);
  check(true);
  assert.equal(right.scrollTop, 250);
  right.move(500);
  assert.equal(left.scrollTop, 150);
  left.move(300);
  assert.equal(right.scrollTop, 1000);
  right.move(0);
  assert.equal(left.scrollTop, 0);
  check(false);
  left.move(40);
  assert.equal(right.scrollTop, 0);
});

test('rounded mirror events do not pull the source back or prevent a new user scroll', t => {
  const left = pane(1000), right = pane(9);
  const {check} = setup(t, left, right);
  check(true);
  left.move(120);
  left.move(198);
  assert.equal(right.scrollTop, 2);
  right.dispatchEvent(new Event('scroll'));
  assert.equal(left.scrollTop, 198);
  right.move(9);
  assert.equal(left.scrollTop, 1000);
  right.move(-10);
  assert.equal(left.scrollTop, 0);
});

test('image load and resize refresh focusability and preserve progress until a pane fits', t => {
  const left = pane(0), right = pane(500);
  const {toggle, check, resize, watched} = setup(t, left, right);
  assert.equal(watched.size, 4);
  assert.equal(toggle.disabled, true);
  assert.equal(left.tabIndex, -1);
  left.scrollHeight = 600;
  left.firstElementChild.dispatchEvent(new Event('load'));
  assert.equal(left.tabIndex, 0);
  assert.equal(toggle.disabled, false);
  check(true);
  left.move(200);
  left.clientHeight = 300;
  right.scrollHeight = 1000;
  resize();
  assert.deepEqual([left.scrollTop, right.scrollTop], [150, 400]);
  right.scrollHeight = 200;
  resize();
  assert.equal(toggle.disabled, true);
  assert.equal(toggle.checked, false);
  assert.equal(right.tabIndex, -1);
  assert.equal(left.scrollTop, 150);
});

test('a lone pane scrolls independently', t => {
  const left = pane(200);
  const single = setup(t, left);
  assert.equal(single.toggle.disabled, true);
  assert.equal(left.tabIndex, 0);
});

test('detaching a pair removes observers and old listeners', t => {
  const left = pane(200), right = pane(600);
  const {check, disconnect, watched} = setup(t, left, right);
  check(true);
  disconnect();
  assert.equal(watched.size, 0);
  check(true);
  left.move(200);
  assert.equal(right.scrollTop, 0);
});
