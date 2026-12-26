const travel = pane => Math.max(0, pane.scrollHeight - pane.clientHeight);

export function comparisonScroll(toggle, panes) {
  let progress = 0;
  const expected = new Map();

  function position(pane) {
    pane.scrollTop = progress * travel(pane);
    // Read back the browser's rounded position to ignore its scroll event.
    expected.set(pane, pane.scrollTop);
  }

  function follow(source) {
    const range = travel(source);
    if (!range) return;
    progress = Math.max(0, Math.min(1, source.scrollTop / range));
    for (const pane of panes) if (pane !== source) position(pane);
  }

  function scroll({currentTarget: pane}) {
    const mirrored = expected.get(pane) === pane.scrollTop;
    expected.delete(pane);
    if (toggle.checked && !mirrored) follow(pane);
  }

  function change() {
    expected.clear();
    if (toggle.checked) follow(panes[0]);
  }

  function measure() {
    for (const pane of panes) pane.tabIndex = travel(pane) ? 0 : -1;
    toggle.disabled = panes.length !== 2 || panes.some(pane => !travel(pane));
    if (toggle.disabled) toggle.checked = false;
    if (toggle.checked) panes.forEach(position);
  }

  toggle.checked = false;
  toggle.addEventListener('change', change);
  const observer = new ResizeObserver(measure);
  for (const pane of panes) {
    pane.addEventListener('scroll', scroll);
    pane.firstElementChild.addEventListener('load', measure);
    observer.observe(pane);
    observer.observe(pane.firstElementChild);
  }
  measure();
  return () => {
    observer.disconnect();
    toggle.removeEventListener('change', change);
    for (const pane of panes) {
      pane.removeEventListener('scroll', scroll);
      pane.firstElementChild.removeEventListener('load', measure);
    }
    toggle.checked = false;
    toggle.disabled = true;
  };
}
