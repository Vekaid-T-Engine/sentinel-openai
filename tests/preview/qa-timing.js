const output = document.getElementById('results');

async function measure(path) {
  const frame = document.createElement('iframe');
  frame.width = 390;
  frame.height = 844;
  frame.title = path;
  const start = performance.now();
  frame.src = path;
  document.getElementById('frame').append(frame);
  try {
    const deadline = start + 8000;
    let renderedMs;
    while (performance.now() < deadline) {
      if (frame.contentDocument?.querySelector('.footer')) {
        renderedMs ??= Math.round(performance.now() - start);
        const navigation = frame.contentWindow.performance.getEntriesByType('navigation')[0];
        if (navigation?.loadEventEnd && frame.contentWindow.navigator.serviceWorker.controller) {
          return {
            route: path,
            observedAppReadyMs: renderedMs,
            documentLoadMs: Math.round(navigation.loadEventEnd),
            documentTransferBytes: navigation.transferSize,
            navigationWorkerStartMs: Math.round(navigation.workerStart)
          };
        }
      }
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    throw new Error(`Timed out while loading ${path}`);
  } finally {
    frame.remove();
  }
}

document.getElementById('start').addEventListener('click', async event => {
  const button = event.currentTarget;
  button.disabled = true;
  output.textContent = 'Measuring…';
  try {
    const samples = [];
    for (const run of [1, 2, 3]) {
      const path = `./sentinel-timing-${run}/#dashboard`;
      samples.push({run, cold: await measure(path), warm: await measure(path)});
    }
    output.textContent = JSON.stringify({ result: 'measured', browser: navigator.userAgent, samples }, null, 2);
  } catch (error) {
    output.textContent = `FAIL: ${error.message}`;
  } finally {
    button.disabled = false;
  }
});
