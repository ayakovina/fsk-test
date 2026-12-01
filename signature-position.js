const controls = document.querySelector('.signature-position-controls');
const menu = document.querySelector('.signature-stage-menu-copy');
const axes = ['x', 'y'];
const storageKey = 'fsk-signature-2-position';

function previewPosition() {
  const position = {};
  for (const axis of axes) {
    const value = controls.elements.namedItem(axis).value;
    position[axis] = value;
    menu.style.setProperty(`--signature-${axis}`, `${value}px`);
    controls.querySelector(`[data-axis="${axis}"]`).value = `${value} px`;
  }
  return position;
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  for (const axis of axes) {
    if (Number.isFinite(Number(saved?.[axis]))) {
      controls.elements.namedItem(axis).value = saved[axis];
    }
  }
} catch {
  // The controls also work with browser storage disabled.
}

function savePosition() {
  const position = previewPosition();
  try {
    localStorage.setItem(storageKey, JSON.stringify(position));
  } catch {
    // The preview has already been updated.
  }
}

previewPosition();
controls.addEventListener('input', savePosition);
controls.addEventListener('reset', () => requestAnimationFrame(savePosition));
