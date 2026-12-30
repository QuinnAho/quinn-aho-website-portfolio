// drives the installed chrome or edge over the devtools protocol, so checks need no npm packages
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BROWSER_PATHS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function launchBrowser() {
  const executable = BROWSER_PATHS.find(path => path && existsSync(path));
  if (!executable) throw new Error('no chrome or edge found, set CHROME_PATH');

  const profile = await mkdtemp(join(tmpdir(), 'site-check-'));
  const child = spawn(executable, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const endpoint = await new Promise((resolve, reject) => {
    let log = '';
    child.stderr.on('data', chunk => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\S+)/);
      if (match) resolve(match[1]);
    });
    child.once('exit', code => reject(new Error(`browser exited early (${code})\n${log}`)));
  });

  const socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

  let nextId = 0;
  const pending = new Map();
  const listeners = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(message.error.message)) : resolve(message.result);
    } else {
      listeners.get(message.sessionId)?.(message.method, message.params);
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function openPage(url, { width = 1440, height = 900, touch = false, scale = 1, reducedMotion = false, blockUrls = [], javascript = true } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    const problems = [];

    listeners.set(sessionId, (method, params) => {
      if (method === 'Runtime.exceptionThrown') problems.push(`exception: ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`);
      if (method === 'Runtime.consoleAPICalled' && params.type === 'error') problems.push(`console: ${params.args.map(a => a.value ?? a.description).join(' ')}`);
      if (method === 'Network.responseReceived' && params.response.status >= 400) problems.push(`${params.response.status}: ${params.response.url}`);
    });

    await Promise.all([call('Page.enable'), call('Runtime.enable'), call('Network.enable')]);
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: touch });
    if (touch) await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    if (reducedMotion) await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    if (blockUrls.length) await call('Network.setBlockedURLs', { urls: blockUrls });
    if (!javascript) await call('Emulation.setScriptExecutionDisabled', { value: true });
    await call('Page.navigate', { url });

    const mouse = (type, x, y, extra = {}) => call('Input.dispatchMouseEvent', { type, x, y, button: 'none', ...extra });
    const page = {
      problems,
      call,
      // polls until the expression is truthy, and gives back false if it never is
      async waitFor(expression, timeout = 6000) {
        for (const end = Date.now() + timeout; Date.now() < end; await sleep(50)) {
          if (await page.run(expression).catch(() => false)) return true;
        }
        return false;
      },
      async run(expression) {
        const { result, exceptionDetails } = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        return result.value;
      },
      async screenshot(path) {
        const { data } = await call('Page.captureScreenshot', { format: 'png' });
        await writeFile(path, Buffer.from(data, 'base64'));
      },
      async press(key, { shift = false } = {}) {
        const codes = { ' ': 32, Tab: 9, Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, PageDown: 34, End: 35, Home: 36 };
        const event = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: codes[key], modifiers: shift ? 8 : 0, text: key === 'Enter' ? '\r' : key === ' ' ? ' ' : undefined };
        await call('Input.dispatchKeyEvent', { type: event.text ? 'keyDown' : 'rawKeyDown', ...event });
        await call('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
      },
      move: (x, y) => mouse('mouseMoved', x, y),
      async click(x, y) {
        await mouse('mouseMoved', x, y);
        await mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
        await mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
      },
      async drag(x, y, dx, dy) {
        await mouse('mouseMoved', x, y);
        await mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
        for (let i = 1; i <= 10; i++) await mouse('mouseMoved', x + dx * i / 10, y + dy * i / 10, { button: 'left', buttons: 1 });
        await mouse('mouseReleased', x + dx, y + dy, { button: 'left', clickCount: 1 });
      },
      wheel: (x, y, deltaY) => mouse('mouseWheel', x, y, { deltaX: 0, deltaY }),
      // real touch events, because Input.synthesizeScrollGesture does nothing in headless chrome
      async swipe(x, y, dx, dy) {
        const touch = (type, touchPoints) => call('Input.dispatchTouchEvent', { type, touchPoints });
        await touch('touchStart', [{ x, y }]);
        for (let i = 1; i <= 15; i++) {
          await touch('touchMove', [{ x: x + dx * i / 15, y: y + dy * i / 15 }]);
          await sleep(12);
        }
        await touch('touchEnd', []);
      },
    };
    await page.waitFor(`location.href !== 'about:blank' && document.readyState === 'complete'`);
    return page;
  }

  return {
    openPage,
    async close() {
      const exited = new Promise(resolve => child.once('exit', resolve));
      await send('Browser.close').catch(() => {});
      await exited;
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
    },
  };
}
