import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const ASTRO_DIR = path.join(ROOT, 'themes', 'monogatari-astro');
const SOURCE_DIR = path.join(ROOT, 'source');
const PUBLIC_OUT = path.join(ROOT, 'public');
const ASTRO_SYNCED_PUBLIC = path.join(ASTRO_DIR, '.synced-public');

const VALID_THEMES = new Set(['monogatari', 'butterfly']);
const SOURCE_STATIC_EXCLUDES = new Set(['_posts', '_data', 'about', 'categories', 'link', 'tags']);

function resolveTheme() {
  const envTheme = process.env.BLOG_THEME?.trim().toLowerCase();
  if (envTheme) {
    if (!VALID_THEMES.has(envTheme)) {
      console.error(`[theme-runner] Unknown BLOG_THEME="${envTheme}". Expected: monogatari | butterfly`);
      process.exit(1);
    }
    return envTheme;
  }

  const configPath = path.join(ROOT, 'blog.config.json');
  if (fs.existsSync(configPath)) {
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const cfgTheme = String(raw?.theme || 'monogatari').trim().toLowerCase();
    if (!VALID_THEMES.has(cfgTheme)) {
      console.error(`[theme-runner] Unknown theme="${cfgTheme}" in blog.config.json. Expected: monogatari | butterfly`);
      process.exit(1);
    }
    return cfgTheme;
  }

  return 'monogatari';
}

function findBin(binName, preferredDirs) {
  const ext = process.platform === 'win32' ? '.cmd' : '';
  for (const dir of preferredDirs) {
    const candidate = path.join(dir, 'node_modules', '.bin', `${binName}${ext}`);
    if (fs.existsSync(candidate)) return candidate;
  }
  return `${binName}${ext}`;
}

function runBin(binPath, args, cwd) {
  const res = spawnSync(binPath, args, {
    cwd,
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
  });
  if (res.error) {
    console.error(`[theme-runner] Failed to run ${binPath}:`, res.error.message);
    process.exit(1);
  }
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

function syncAstroStaticAssets() {
  fs.rmSync(ASTRO_SYNCED_PUBLIC, { recursive: true, force: true });
  fs.mkdirSync(ASTRO_SYNCED_PUBLIC, { recursive: true });

  if (!fs.existsSync(SOURCE_DIR)) return;
  for (const entry of fs.readdirSync(SOURCE_DIR, { withFileTypes: true })) {
    const name = entry.name;
    if (name.startsWith('.') || name.startsWith('_')) continue;
    if (SOURCE_STATIC_EXCLUDES.has(name)) continue;
    if (entry.isFile() && name.toLowerCase().endsWith('.md')) continue;

    const srcPath = path.join(SOURCE_DIR, name);
    const dstPath = path.join(ASTRO_SYNCED_PUBLIC, name);
    fs.cpSync(srcPath, dstPath, { recursive: true });
  }
}

const [, , action = 'build', ...extraArgs] = process.argv;
const theme = resolveTheme();

console.log(`[theme-runner] theme=${theme} action=${action} outDir=public/`);

if (theme === 'monogatari') {
  const astroBin = findBin('astro', [ASTRO_DIR, ROOT]);

  if (action === 'clean') {
    fs.rmSync(PUBLIC_OUT, { recursive: true, force: true });
    fs.rmSync(ASTRO_SYNCED_PUBLIC, { recursive: true, force: true });
    fs.rmSync(path.join(ASTRO_DIR, '.astro'), { recursive: true, force: true });
    process.exit(0);
  }

  syncAstroStaticAssets();

  if (action === 'build') {
    fs.rmSync(PUBLIC_OUT, { recursive: true, force: true });
    runBin(astroBin, ['build', ...extraArgs], ASTRO_DIR);
  } else if (action === 'dev' || action === 'server') {
    runBin(astroBin, ['dev', ...extraArgs], ASTRO_DIR);
  } else if (action === 'preview') {
    runBin(astroBin, ['preview', ...extraArgs], ASTRO_DIR);
  } else {
    console.error(`[theme-runner] Unsupported action "${action}". Expected: build | dev | preview | clean`);
    process.exit(1);
  }
} else if (theme === 'butterfly') {
  const hexoBin = findBin('hexo', [ROOT]);

  if (action === 'clean') {
    runBin(hexoBin, ['clean'], ROOT);
  } else if (action === 'build') {
    runBin(hexoBin, ['clean'], ROOT);
    runBin(hexoBin, ['generate', ...extraArgs], ROOT);
  } else if (action === 'dev' || action === 'server') {
    runBin(hexoBin, ['server', ...extraArgs], ROOT);
  } else if (action === 'preview') {
    runBin(hexoBin, ['clean'], ROOT);
    runBin(hexoBin, ['generate'], ROOT);
    runBin(hexoBin, ['server', ...extraArgs], ROOT);
  } else {
    console.error(`[theme-runner] Unsupported action "${action}". Expected: build | dev | preview | clean`);
    process.exit(1);
  }
}
