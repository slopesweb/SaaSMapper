import assert from 'node:assert/strict';
import test from 'node:test';
import { comparisonDivider } from '../src/ui/comparison-divider.mjs';
import { messages } from '../src/ui/messages.mjs';

class Element extends EventTarget {
  constructor(tag) {
    super();
    this.tag = tag;
  }
  ownerDocument = {createElement: tag => new Element(tag)};
  children = [];
  style = {setProperty(name, value) { this[name] = value; }};
  attributes = new Map();
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this.attributes.set(name, value); }
  get childElementCount() { return this.children.length; }
  get valueAsNumber() { return Number(this.value); }
  emit(type) { this.dispatchEvent(new Event(type)); }
}

const pair = [
  {src: '/api/profiles/a/images/one.png', alt: '<b>Demo</b>'},
  {src: '/api/profiles/b/images/two.png', alt: 'Revisão'}
];

function mount(container = new Element('div')) {
  comparisonDivider(container, pair, messages);
  const [details] = container.children;
  const [summary, names, help, status, frame, shares] = details.children;
  assert.equal(frame.childElementCount, 0);
  details.open = true;
  details.emit('toggle');
  const [before, after, slider] = frame.children;
  return {container, details, summary, names, help, status, frame, shares, before, after, slider};
}

test('only a complete pair creates a disclosure and only opening it requests both layers', () => {
  const container = new Element('div');
  comparisonDivider(container, pair.slice(0, 1), messages);
  assert.equal(container.childElementCount, 0);
  const {summary, names, before, after, frame, status} = mount(container);
  assert.equal(summary.textContent, 'Compare before and after');
  assert.equal(names.textContent, 'Before · <b>Demo</b> → After · Revisão');
  assert.equal(names.childElementCount, 0);
  assert.deepEqual([before.src, after.src], pair.map(image => image.src));
  after.emit('load');
  assert.equal(frame.hidden, true);
  before.emit('load');
  assert.equal(frame.hidden, false);
  assert.equal(status.hidden, true);
});

test('native range reports the visible shares at the midpoint, extremes and single steps', () => {
  const {slider, frame, shares, names, help} = mount();
  assert.deepEqual([slider.tag, slider.type, slider.min, slider.max, slider.step, slider.value],
    ['input', 'range', '0', '100', '1', '50']);
  assert.equal(slider.attributes.get('aria-label'), messages.divider);
  assert.equal(slider.attributes.get('aria-describedby'), names.id + ' ' + help.id);
  assert.equal(shares.textContent, 'Before 50%, After 50%');
  for (const position of [0, 1, 49, 100]) {
    slider.value = String(position);
    slider.emit('input');
    assert.equal(frame.style['--split'], position + '%');
    assert.equal(shares.textContent, 'Before ' + position + '%, After ' + (100 - position) + '%');
    assert.equal(slider.attributes.get('aria-valuetext'), shares.textContent);
  }
});

test('a broken layer leaves a localized error instead of a partial comparison', () => {
  const {before, after, status, frame, shares} = mount();
  before.emit('error');
  after.emit('load');
  assert.equal(status.textContent, messages.dividerError);
  assert.equal(frame.hidden, true);
  assert.equal(shares.hidden, true);
});

test('reopening retains the split while a replacement pair ignores old events and starts centered', () => {
  const old = mount();
  old.slider.value = '27';
  old.slider.emit('input');
  old.details.open = false;
  old.details.emit('toggle');
  old.details.open = true;
  old.details.emit('toggle');
  assert.equal(old.frame.childElementCount, 3);
  assert.equal(old.shares.textContent, 'Before 27%, After 73%');
  const current = mount(old.container);
  old.before.emit('load');
  old.after.emit('load');
  assert.equal(current.frame.hidden, true);
  assert.equal(current.slider.value, '50');
  comparisonDivider(old.container, [], messages);
  assert.equal(old.container.childElementCount, 0);
});
