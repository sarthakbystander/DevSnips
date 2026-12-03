/**
 * Offline tests for `npx devsnips add kit <slug>`
 *
 * Uses DEVSNIPS_KITS_INDEX_URL, DEVSNIPS_REGISTRY_URL, and DEVSNIPS_RAW_BASE
 * against a local HTTP fixture server.
 */

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const { parseAddCommand } = require('../src/utils/args.js');
const { resolveKit } = require('../src/registry/resolver.js');
const { runAddKitCommand } = require('../src/commands/add.js');

const RES_1 = 'Vanilla/Sections/Navigation/navbar-simple';
const RES_2 = 'Vanilla/Sections/Hero/hero-minimal';

const KITS_INDEX = {
  version: 1,
  generatedAt: '2026-12-03T00:00:00Z',
  libraryCommit: 'deadbeef',
  kits: [
    {
      id: 'kit-vanilla-starter',
      slug: 'vanilla-starter',
      name: 'Vanilla Starter Kit',
      version: '1.0.0',
      tier: 'free',
      technology: 'vanilla',
      outcome: 'Ship a complete landing page.',
      groups: [
        { name: 'Layout', resources: [RES_1] },
        { name: 'Hero', resources: [RES_2] }
      ],
      resources: [RES_1, RES_2],
      install: 'npx devsnips add kit vanilla-starter',
      zip: 'https://example.invalid/vanilla-starter.zip',
      sha256: ''
    }
  ]
};

const REGISTRY = {
  families: [
    {
      name: 'Navigation',
      tech: 'Vanilla HTML/CSS/JS',
      type: 'section',
      category: 'Sections',
      variants: [{ path: RES_1, type: 'section', files: ['code.html'] }]
    },
    {
      name: 'Hero',
      tech: 'Vanilla HTML/CSS/JS',
      type: 'section',
      category: 'Sections',
      variants: [{ path: RES_2, type: 'section', files: ['code.html'] }]
    }
  ]
};

let server;
let baseUrl;

before(async () => {
  server = http.createServer((req, res) => {
    if (req.url === '/kits-index.json') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(KITS_INDEX));
      return;
    }
    if (req.url === '/snippets-index.json') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(REGISTRY));
      return;
    }
    if (req.url === `/library/${RES_1}/code.html` || req.url === `/library/${RES_2}/code.html`) {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('<section>fixture</section>\n');
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  if (server) {
    server.close();
  }
});

test('parseAddCommand parses kit subcommand and flags', () => {
  assert.deepStrictEqual(
    parseAddCommand(['add', 'kit', 'vanilla-starter', '--dry-run']),
    { mode: 'kit', kitSlug: 'vanilla-starter', force: false, dryRun: true }
  );
  assert.deepStrictEqual(
    parseAddCommand(['add', 'kit']),
    { error: 'missing-kit-slug' }
  );
});

test('resolveKit matches slug case-insensitively and returns null for unknown', () => {
  assert.strictEqual(resolveKit('vanilla-starter', KITS_INDEX).id, 'kit-vanilla-starter');
  assert.strictEqual(resolveKit('VANILLA-STARTER', KITS_INDEX).id, 'kit-vanilla-starter');
  assert.strictEqual(resolveKit('missing-kit', KITS_INDEX), null);
});

async function runKitInTempDir(fn) {
  const prevCwd = process.cwd();
  const prevKits = process.env.DEVSNIPS_KITS_INDEX_URL;
  const prevReg = process.env.DEVSNIPS_REGISTRY_URL;
  const prevRaw = process.env.DEVSNIPS_RAW_BASE;
  const prevExit = process.exit;
  const prevLog = console.log;
  const lines = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devsnips-kit-test-'));

  process.chdir(dir);
  process.env.DEVSNIPS_KITS_INDEX_URL = `${baseUrl}/kits-index.json`;
  process.env.DEVSNIPS_REGISTRY_URL = `${baseUrl}/snippets-index.json`;
  process.env.DEVSNIPS_RAW_BASE = `${baseUrl}/`;
  console.log = (...parts) => {
    lines.push(parts.join(' '));
  };
  process.exit = (code = 0) => {
    const err = new Error(`EXIT:${code}`);
    err.exitCode = code;
    throw err;
  };

  try {
    await fn(dir, lines);
  } finally {
    process.chdir(prevCwd);
    if (prevKits === undefined) delete process.env.DEVSNIPS_KITS_INDEX_URL;
    else process.env.DEVSNIPS_KITS_INDEX_URL = prevKits;
    if (prevReg === undefined) delete process.env.DEVSNIPS_REGISTRY_URL;
    else process.env.DEVSNIPS_REGISTRY_URL = prevReg;
    if (prevRaw === undefined) delete process.env.DEVSNIPS_RAW_BASE;
    else process.env.DEVSNIPS_RAW_BASE = prevRaw;
    process.exit = prevExit;
    console.log = prevLog;
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('add kit --dry-run resolves plan without writing files', async () => {
  await runKitInTempDir(async (dir, lines) => {
    let code = null;
    try {
      await runAddKitCommand('vanilla-starter', { dryRun: true });
    } catch (e) {
      code = e.exitCode;
    }
    const output = lines.join('\n');
    assert.strictEqual(code, 0, output);
    assert.ok(output.includes('Install plan (2 resources):'), output);
    assert.ok(output.includes('Layout:'), output);
    assert.strictEqual(fs.existsSync(path.join(dir, 'devsnips')), false);
  });
});

test('add kit installs all kit resources and updates devsnips/config.json', async () => {
  await runKitInTempDir(async (dir, lines) => {
    let code = null;
    try {
      await runAddKitCommand('vanilla-starter', {});
    } catch (e) {
      code = e.exitCode;
    }
    const output = lines.join('\n');
    assert.strictEqual(code, 0, output);
    assert.strictEqual(
      fs.existsSync(path.join(dir, 'devsnips/vanilla/sections/navigation/navbar-simple/code.html')),
      true
    );
    assert.strictEqual(
      fs.existsSync(path.join(dir, 'devsnips/vanilla/sections/hero/hero-minimal/code.html')),
      true
    );
    const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'devsnips/config.json'), 'utf8'));
    assert.strictEqual(cfg.resources.length, 2);
  });
});
