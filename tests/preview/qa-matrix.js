const widths = [320, 390, 430, 768, 1440];
const routes = ['dashboard', 'assets', 'risks', 'incidents', 'tasks', 'report', 'settings'];
const frames = document.getElementById('frames');
const result = document.getElementById('matrix-result');
const run = document.getElementById('run');

async function measure(route, width) {
  const frame = document.createElement('iframe');
  frame.title = `${route} · ${width}px`;
  frame.width = width;
  frame.height = 900;
  frame.src = `./sentinel-openai/#${route}`;
  frames.append(frame);

  try {
    const deadline = performance.now() + 5500;
    while (performance.now() < deadline) {
      const view = frame.contentDocument;
      if (view?.querySelector('.footer')) {
        const root = view.documentElement;
        const client = root.clientWidth;
        const scroll = root.scrollWidth;
        return { route, viewport: width, client, scroll, pass: scroll === client && frame.contentWindow.innerWidth === width };
      }
      await new Promise(resolve => setTimeout(resolve, 65));
    }
    return { route, viewport: width, pass: false, error: 'App did not finish rendering' };
  } finally {
    frame.remove();
  }
}

run.addEventListener('click', async () => {
  run.disabled = true;
  result.textContent = 'Measuring…';
  try {
    const measurements = [];
    for (const route of routes) {
      measurements.push(...await Promise.all(widths.map(width => measure(route, width))));
    }
    result.textContent = JSON.stringify({
      browser: navigator.userAgent,
      result: measurements.every(item => item.pass) ? 'passed' : 'failed',
      count: measurements.length,
      measurements
    }, null, 2);
  } finally {
    run.disabled = false;
  }
});
