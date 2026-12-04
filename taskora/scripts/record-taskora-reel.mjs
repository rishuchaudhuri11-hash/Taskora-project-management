import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const APP_URL = process.env.APP_URL || 'http://localhost:5173';
const OUT_DIR = path.resolve('reel-output');
const FRAMES_DIR = path.join(OUT_DIR, 'frames');
fs.mkdirSync(FRAMES_DIR, { recursive: true });

// Deterministic 1080x1920 vertical capture with cursor ripple & camera zoom helpers
async function addRipple(page, x, y) {
  await page.evaluate(
    ({ cx, cy }) => {
      const ripple = document.createElement('div');
      ripple.style.position = 'fixed';
      ripple.style.left = `${cx}px`;
      ripple.style.top = `${cy}px`;
      ripple.style.width = '18px';
      ripple.style.height = '18px';
      ripple.style.marginLeft = '-9px';
      ripple.style.marginTop = '-9px';
      ripple.style.borderRadius = '9999px';
      ripple.style.border = '3px solid #3B82F6';
      ripple.style.pointerEvents = 'none';
      ripple.style.zIndex = '99999';
      ripple.style.transition = 'transform 420ms ease-out, opacity 420ms ease-out';
      document.body.appendChild(ripple);
      requestAnimationFrame(() => {
        ripple.style.transform = 'scale(3.4)';
        ripple.style.opacity = '0';
      });
      setTimeout(() => ripple.remove(), 460);
    },
    { cx: x, cy: y }
  );
}

async function setCameraZoom(page, scale = 1, originX = '50%', originY = '35%') {
  await page.evaluate(
    ({ s, ox, oy }) => {
      const root = document.getElementById('root');
      if (!root) return;
      root.style.transition = 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)';
      root.style.transformOrigin = `${ox} ${oy}`;
      root.style.transform = `scale(${s})`;
    },
    { s: scale, ox: originX, oy: originY }
  );
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 540, height: 960 },
  deviceScaleFactor: 2, // 1080x1920 physical pixels
});

await page.goto(APP_URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);

let frameIdx = 0;
const captureFrames = async (count, delayMs = 40) => {
  for (let i = 0; i < count; i++) {
    const filePath = path.join(FRAMES_DIR, `frame_${String(frameIdx++).padStart(4, '0')}.png`);
    await page.screenshot({ path: filePath });
    await page.waitForTimeout(delayMs);
  }
};

// Scene 1: Dashboard + zoom into KPI cards
await setCameraZoom(page, 1.06, '50%', '25%');
await captureFrames(18);

// Scene 2: Open Command Palette via Ctrl+K
await setCameraZoom(page, 1, '50%', '30%');
await page.keyboard.press('Control+k');
await page.waitForTimeout(250);
await page.keyboard.type('Kanban');
await captureFrames(16);
await page.keyboard.press('Enter');
await page.waitForTimeout(300);

// Scene 3: Kanban FLIP view + ripple
await addRipple(page, 270, 260);
await captureFrames(20);

// Scene 4: Settings accent showcase
await page.getByRole('button', { name: 'Settings' }).first().click();
await page.waitForTimeout(250);
await captureFrames(18);

await browser.close();

// Synthesize subtle click/transition audio with FFmpeg lavfi and encode 1080x1920 MP4
const outMp4 = path.join(OUT_DIR, 'taskora-demo-1080x1920.mp4');
const cmd = [
  'ffmpeg -y -framerate 24',
  `-i "${path.join(FRAMES_DIR, 'frame_%04d.png')}"`,
  '-f lavfi -i "sine=frequency=520:duration=0.06,adelay=300|300,volume=0.12"',
  '-vf "scale=1080:1920:flags=lanczos"',
  '-c:v libx264 -pix_fmt yuv420p -c:a aac -shortest',
  `"${outMp4}"`
].join(' ');

execSync(cmd, { stdio: 'inherit' });
console.log('Generated demo reel:', outMp4);
