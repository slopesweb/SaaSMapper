// Each selection owns its disclosure. Late image events can only affect that pair.
export function comparisonDivider(container, images, copy) {
  container.replaceChildren();
  if (images.length !== 2) return;

  const create = (tag, text = '') => {
    const element = container.ownerDocument.createElement(tag);
    element.textContent = text;
    return element;
  };
  const details = create('details');
  const names = create('p', copy.before + ' · ' + images[0].alt + ' → ' + copy.after + ' · ' + images[1].alt);
  names.id = 'divider-names';
  const help = create('p', copy.dividerHelp);
  help.id = 'divider-help';
  const status = create('p', copy.dividerLoading);
  status.setAttribute('role', 'status');
  const frame = create('div');
  frame.className = 'divider-frame';
  frame.hidden = true;
  const slider = create('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '100';
  slider.step = '1';
  slider.value = '50';
  slider.setAttribute('aria-label', copy.divider);
  slider.setAttribute('aria-describedby', 'divider-names divider-help');
  const shares = create('p');
  shares.hidden = true;

  function render() {
    const value = slider.valueAsNumber;
    frame.style.setProperty('--split', value + '%');
    shares.textContent = copy.before + ' ' + value + '%, ' + copy.after + ' ' + (100 - value) + '%';
    slider.setAttribute('aria-valuetext', shares.textContent);
  }
  slider.addEventListener('input', render);
  render();

  details.addEventListener('toggle', () => {
    if (!details.open || frame.childElementCount) return;
    let loaded = 0;
    for (const source of images) {
      const image = create('img');
      image.alt = '';
      image.addEventListener('load', () => {
        if (++loaded === 2) {
          status.hidden = true;
          frame.hidden = shares.hidden = false;
        }
      }, {once: true});
      image.addEventListener('error', () => { status.textContent = copy.dividerError; }, {once: true});
      image.src = source.src;
      frame.append(image);
    }
    frame.append(slider);
  });
  details.append(create('summary', copy.beforeAfter), names, help, status, frame, shares);
  container.append(details);
}
