/**
 * Repository invariants — executable replacements for documentation prose.
 *
 * Every rule here used to live only in README/CONTRIBUTING/SECURITY prose (or
 * in contributors' heads). Prose decays; these checks run in CI and fail the
 * build. If a rule cannot be checked mechanically it belongs in AGENTS.md (the
 * minimal, judgment-only root instructions), not in a long document.
 *
 * Run: node --test "test/*.test.mjs" (included in `npm test`).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEXT_EXTENSIONS = new Set([
  '.js', '.mjs', '.cjs', '.json', '.md', '.yml', '.yaml', '.svg', '.txt',
]);
const SKIP_DIRS = new Set(['.git', 'node_modules']);

const rel = (name) => path.join(ROOT, name);
const read = (name) => readFileSync(rel(name), 'utf8');
const exists = (name) => existsSync(rel(name));
const readJson = (name) => JSON.parse(read(name));

/** Recursively list repo files (relative, forward slashes), skipping .git/node_modules. */
function listFiles(dir = ROOT, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      listFiles(absolute, out);
    } else if (entry.isFile()) {
      out.push(path.relative(ROOT, absolute).split(path.sep).join('/'));
    }
  }
  return out;
}

/** Expand the tiny glob subset used by package.json "files". */
function globMatches(pattern) {
  const slash = pattern.indexOf('/');
  const dir = slash === -1 ? '' : pattern.slice(0, slash);
  const name = slash === -1 ? pattern : pattern.slice(slash + 1);
  const base = rel(dir || '.');
  if (!existsSync(base)) return [];
  const re = new RegExp(`^${name.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
  return readdirSync(base).filter((entry) => re.test(entry) && statSync(path.join(base, entry)).isFile());
}

const pkg = readJson('package.json');
const client = read('client.js');
const host = read('index.js');
const patch = read('cordis.patch.yml');

/* ------------------------------------------------------------------ */
/* 1. Package / bundle identity                                       */
/* ------------------------------------------------------------------ */

test('package and bundle metadata agree on one identity', () => {
  assert.equal(pkg.name, '@xumi0920/dsh-deepseek-chat-mode');
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.private, undefined, 'must stay publishable');
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml');
  assert.equal(pkg.dsh?.client?.platform, 'web');
  assert.equal(pkg.dsh?.client?.immediately, true);
  assert.ok(exists(pkg.dsh.bundle.patch), 'bundle patch file must exist');
  assert.ok(exists('index.js'), 'host entry must exist');

  assert.match(patch, /^-\s*insert:/m);
  assert.match(patch, /id:\s*deepseek-chat-mode\b/);
  assert.ok(patch.includes(`name: '${pkg.name}'`), 'patch row must load the package');

  assert.ok(client.includes('window.__ModuleLoader__.load({'), 'client half is a loader bundle');
  assert.ok(
    client.includes(`id: '${pkg.name}'`),
    'client module id must equal the package name',
  );
  assert.ok(client.includes(`const PACKAGE_ID = '${pkg.name}'`));
  assert.ok(host.includes(`const PACKAGE_ID = '${pkg.name}'`));
});

/* ------------------------------------------------------------------ */
/* 2. Zero runtime dependencies (host, client and parser)             */
/* ------------------------------------------------------------------ */

test('runtime is dependency-free and imports only builtins/relative modules', () => {
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
    assert.equal(pkg[field], undefined, `package.json must not declare ${field}`);
  }
  for (const file of ['index.js', 'src/share.js']) {
    const source = read(file);
    for (const line of source.split('\n')) {
      if (!/^\s*import\s/.test(line)) continue;
      assert.match(line, /from\s+'(node:|\.\/)/, `${file}: unexpected import: ${line.trim()}`);
    }
  }
  assert.doesNotMatch(client, /^\s*import\s/m, 'client bundle must not import modules');
});

/* ------------------------------------------------------------------ */
/* 3. Host/client route contract                                      */
/* ------------------------------------------------------------------ */

test('host routes and client bridge share one prefix', () => {
  const prefix = '/dsh-deepseek-chat-mode';
  assert.ok(host.includes(`const ROUTE_BASE = '${prefix}'`));
  assert.ok(client.includes(`const HOST_BASE = '${prefix}'`));
  for (const suffix of ['/resolve', '/create-task', '/client-event', '/client-events']) {
    assert.ok(host.includes(suffix), `host must register ${suffix}`);
  }
  assert.ok(host.includes('isSameOriginRequest'), 'same-origin guard must stay wired');
  assert.equal((host.match(/!isSameOriginRequest\(req, origin\)/g) ?? []).length, 2);

});

/* ------------------------------------------------------------------ */
/* 4. Network allowlist: only DeepSeek public share origin            */
/* ------------------------------------------------------------------ */

test('source files only talk to the documented DeepSeek origin', () => {
  const allowedHosts = new Set(['chat.deepseek.com']);
  for (const file of ['index.js', 'client.js', 'src/share.js']) {
    const source = read(file);
    for (const match of source.matchAll(/https?:\/\/([^/'"`\s]+)/g)) {
      const hostname = match[1].replace(/:\d+$/, '').toLowerCase();
      assert.ok(allowedHosts.has(hostname), `${file}: unexpected network host ${hostname}`);
    }
  }
});

/* ------------------------------------------------------------------ */
/* 5. Privacy lint: no real share ids, local paths, secrets          */
/* ------------------------------------------------------------------ */

test('repository text contains no private paths, real share ids or secrets', () => {
  const banned = [
    { name: 'real share id', re: /1jiejgbchy3ijm5wvv/ },
    { name: 'windows absolute path', re: /\b[A-Za-z]:\\/ },
    { name: 'home absolute path', re: /\/(Users|home)\/[^/\s]+/ },
    { name: 'old package prefix', re: /@local\// },
    { name: 'old package name', re: /dsh-deepseek-bridge|deepseek-bridge/ },
    { name: 'session id', re: /\bsession-[0-9a-f]{8,}\b/ },
    { name: 'bearer token', re: /\bBearer\s+[A-Za-z0-9._~+/-]{16,}/ },
    { name: 'assigned secret', re: /\b(api[_-]?key|secret|access[_-]?token)\s*[:=]\s*['"][^'"]{8,}['"]/i },
  ];
  for (const file of listFiles()) {
    if (!TEXT_EXTENSIONS.has(path.extname(file).toLowerCase())) continue;
    if (file === 'test/repo.test.mjs') continue; // this file *defines* the banned patterns
    const text = read(file);
    for (const rule of banned) {
      assert.ok(!rule.re.test(text), `${file}: matches banned pattern "${rule.name}"`);
    }
  }
});

/* ------------------------------------------------------------------ */
/* 6. Offline fixture is synthetic                                    */
/* ------------------------------------------------------------------ */

test('test fixture is synthetic and structurally valid', () => {
  const raw = read('fixtures/share-sample.json');
  assert.ok(raw.includes('__fixture_note'), 'fixture must declare itself synthetic');
  assert.ok(!raw.includes('chat.deepseek.com/share/'), 'fixture must not embed a share URL');
  const envelope = JSON.parse(raw);
  assert.equal(envelope.code, 0);
  assert.equal(envelope.data.biz_code, 0);
  const messages = envelope.data.biz_data.messages;
  assert.equal(messages.length, 4);
  assert.deepEqual(messages.map((m) => m.role), ['USER', 'ASSISTANT', 'USER', 'ASSISTANT']);
});

/* ------------------------------------------------------------------ */
/* 7. Docs links point at files that exist (skip empty eval stubs)    */
/* ------------------------------------------------------------------ */

test('markdown links resolve to files in the repository', () => {
  const files = listFiles().filter((file) => path.extname(file).toLowerCase() === '.md');
  for (const file of files) {
    const text = read(file);
    if (!text.trim()) continue; // ablation condition stubs
    const dir = path.dirname(rel(file));
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      const target = match[1].trim();
      if (/^(https?:|mailto:|#)/i.test(target)) continue;
      const pathname = target.split('#')[0];
      if (!pathname) continue;
      assert.ok(
        existsSync(path.resolve(dir, pathname)),
        `${file}: broken relative link ${target}`,
      );
    }
  }
});

/* ------------------------------------------------------------------ */
/* 8. Minimal root instructions exist and stay minimal                */
/* ------------------------------------------------------------------ */

test('AGENTS.md exists, is minimal, and carries the non-automatable rules', () => {
  assert.ok(exists('AGENTS.md'), 'AGENTS.md must exist');
  const text = read('AGENTS.md');
  const bytes = Buffer.byteLength(text, 'utf8');
  assert.ok(bytes <= 4096, `AGENTS.md must stay small (is ${bytes} bytes)`);
  assert.ok(text.split('\n').length <= 60, 'AGENTS.md must stay short (<= 60 lines)');
  assert.match(text, /not an official|非官方/i, 'must state it is not an official product');
  assert.match(text, /#4d6bfe/, 'must pin the brand blue that cannot be derived from code');
  assert.match(text, /fake success|假装成功|honest/i, 'must require honest failure reporting');
});

/* ------------------------------------------------------------------ */
/* 8b. Documentation budget (prune decision turned into a check)      */
/* ------------------------------------------------------------------ */

test('agent-facing documentation budget holds', () => {
  const rootDocs = new Set([
    'AGENTS.md', 'README.md', 'SECURITY.md', 'CHANGELOG.md', 'THIRD_PARTY_NOTICES.md',
  ]);
  for (const file of listFiles()) {
    if (!/\.md$/.test(file)) continue;
    if (!file.includes('/')) {
      assert.ok(rootDocs.has(file), `unexpected root doc: ${file}; put rules in checks, not prose`);
    } else {
      assert.ok(
        file.startsWith('docs/audit/'),
        `unexpected prose doc: ${file} (only audit reports may live under docs/)`,
      );
    }
  }
  for (const pruned of ['CONTRIBUTING.md', 'ROADMAP.md', 'docs/verification.md']) {
    assert.ok(
      !exists(pruned),
      `${pruned} was pruned by the 2026-12-04 documentation ablation; do not re-add prose`,
    );
  }
  assert.ok(Buffer.byteLength(read('README.md'), 'utf8') <= 8192, 'README must stay a short user doc');
  assert.ok(Buffer.byteLength(read('SECURITY.md'), 'utf8') <= 4096, 'SECURITY must stay a policy doc');
});

/* ------------------------------------------------------------------ */
/* 9. Localized display metadata is complete                          */
/* ------------------------------------------------------------------ */

test('locale resources provide title and description', () => {
  for (const locale of ['zh', 'en']) {
    const meta = readJson(`locale/${locale}.json`).meta;
    assert.ok(meta?.title?.trim(), `${locale}: missing meta.title`);
    assert.ok(meta?.description?.trim(), `${locale}: missing meta.description`);
  }
});

/* ------------------------------------------------------------------ */
/* 10. Brand switch invariants (prose "blue mode", "priority -1")     */
/* ------------------------------------------------------------------ */

test('brand switch shadows the shipped slots at priority -1', () => {
  for (const slot of ['sidebar.brand.name', 'sidebar.brand.mark']) {
    const escaped = slot.replace(/\./g, '\\.');
    assert.match(
      client,
      new RegExp(`name:\\s*'${escaped}',\\s*priority:\\s*-1`),
      `${slot} must register at priority -1`,
    );
    assert.ok(
      !new RegExp(`name:\\s*'${escaped}',\\s*priority:\\s*0`).test(client),
      `${slot} must not register at the shipped priority 0`,
    );
  }
  assert.ok(client.includes('#4d6bfe'), 'chat-mode brand blue is pinned inline');
});

/* ------------------------------------------------------------------ */
/* 11. Chat browser tab is remembered and reused (prose "tab reuse")  */
/* ------------------------------------------------------------------ */

test('chat tab is persisted per session and reused before opening a new tab', () => {
  assert.ok(client.includes('chatTabStorageKey'));
  assert.ok(client.includes('localStorage.setItem'));
  assert.match(client, /sidebar\.(focus|openTab)\(/);
  assert.ok(client.includes('sidebar.hide'), 'exit path should collapse the panel');
  const enterBody = client.slice(client.indexOf('function enterChat'), client.indexOf('function revealChat'));
  const reuseIndex = enterBody.indexOf('sidebar.focus');
  const createIndex = enterBody.indexOf("sidebar.openTab('browser'");
  assert.ok(reuseIndex !== -1, 'enterChat must try to focus the remembered tab');
  assert.ok(createIndex !== -1, 'enterChat must open a tab when none exists');
  assert.ok(reuseIndex < createIndex, 'reuse must be attempted before creating a new tab');
});

/* ------------------------------------------------------------------ */
/* 12. Tool definition matches the documented agent capability        */
/* ------------------------------------------------------------------ */

test('agent tool is registered with the documented name and required url', () => {
  assert.ok(host.includes("name: 'deepseek_share_import'"));
  assert.match(host, /url:\s*\{\s*type:\s*'string'/);
  assert.match(host, /required:\s*\['url'\]/);
});

/* ------------------------------------------------------------------ */
/* 13. Publish/CI plumbing: no restated numbers, real checks          */
/* ------------------------------------------------------------------ */

test('docs do not restate code-owned numbers; CI runs the suite on both Nodes', () => {
  const docs = listFiles().filter((file) => /\.md$/.test(file) && !file.startsWith('docs/audit/'));
  for (const file of docs) {
    const text = read(file);
    if (!text.trim()) continue;
    assert.ok(
      !/\b\d+\s*(个)?\s*(离线)?\s*(单测|unit tests?|offline unit tests?)/i.test(text),
      `${file}: do not restate the test count; link to npm test instead`,
    );
  }
  const workflow = read('.github/workflows/test.yml');
  assert.match(workflow, /node:\s*\[22,\s*24\]/);
  assert.match(workflow, /node --test "test\/\*\.test\.mjs"/);
  assert.ok(!/npm install|pnpm install/.test(workflow), 'suite must need no dependency install');
});

/* ------------------------------------------------------------------ */
/* 14. package.json files/exports resolve on disk                     */
/* ------------------------------------------------------------------ */

test('publish surface matches the repository', () => {
  assert.equal(pkg.engines?.node, '>=22');
  for (const pattern of pkg.files ?? []) {
    assert.ok(globMatches(pattern).length > 0, `files entry matches nothing: ${pattern}`);
  }
  for (const target of Object.values(pkg.exports ?? {})) {
    if (typeof target !== 'string') continue;
    const surface = target.replace(/^\.\//, '');
    if (surface.includes('*')) {
      assert.ok(globMatches(surface).length > 0, `export matches nothing: ${target}`);
    } else {
      assert.ok(exists(surface), `export missing: ${target}`);
    }
  }
  assert.ok(exists('LICENSE'));
  assert.ok(exists('THIRD_PARTY_NOTICES.md'));
});

/* ------------------------------------------------------------------ */
/* 15. Version and changelog stay in sync                             */
/* ------------------------------------------------------------------ */

test('CHANGELOG has an entry for the current version', () => {
  assert.ok(read('CHANGELOG.md').includes(`## ${pkg.version}`));
});
