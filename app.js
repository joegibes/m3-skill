const form = document.querySelector('.controls');
const panes = [...document.querySelectorAll('.panes section')];
const narrow = matchMedia('(max-width: 767px)');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const themeOf = (root) => root.dataset.theme ?? (systemDark.matches ? 'dark' : 'light');

// Each app has its own theme button, so press it when the app differs from this page.
function matchTheme(frame) {
  const doc = frame.contentDocument;
  const button = doc?.querySelector('#appearance, #themeBtn, #top-theme-toggle');
  if (button && themeOf(doc.documentElement) !== themeOf(document.documentElement)) button.click();
}

function showModel() {
  for (const pane of panes) {
    const url = `previews/${form.elements.model.value}/${pane.dataset.arm}/index.html`;
    pane.querySelector('a').href = url;
    pane.querySelector('iframe').contentWindow.location.replace(new URL(url, location.href));
  }
}

function fit() {
  const desktop = !narrow.matches && form.elements.size.value === 'desktop';
  for (const pane of panes) {
    const style = getComputedStyle(pane);
    const room = pane.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    if (room <= 0) continue;
    const width = desktop ? 1280 : narrow.matches ? room : 390;
    const height = desktop ? 800 : Math.min(844, Math.max(600, innerHeight - 120));
    const scale = Math.min(1, room / width);
    const screen = pane.querySelector('.screen');
    const frame = pane.querySelector('iframe');
    screen.style.width = `${width * scale}px`;
    screen.style.height = `${height * scale}px`;
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    frame.style.transform = scale < 1 ? `scale(${scale})` : '';
  }
}

for (const pane of panes) {
  const frame = pane.querySelector('iframe');
  frame.addEventListener('load', () => matchTheme(frame));
}
form.addEventListener('change', (event) => {
  if (event.target.name === 'model') showModel();
  fit();
});
new MutationObserver(() => panes.forEach((pane) => matchTheme(pane.querySelector('iframe'))))
  .observe(document.documentElement, { attributeFilter: ['data-theme'] });
addEventListener('resize', fit);
fit();
showModel();
