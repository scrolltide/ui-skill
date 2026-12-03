// Proves the skill's pattern code works as written. Run: node tools/test-patterns.mjs [--modules <node_modules>]
//
// 1. Every fenced code block in patterns/*.md whose first line names a path (// src/ui/data.ts)
//    is written to .test/ at that path, byte for byte.
// 2. demo/ (renders the worked screen, or a page of loading, empty and error states) is copied in.
// 3. tsc --noEmit with strict settings, then esbuild bundles it.
// 4. The skill's own scripts/uicheck.mjs runs on the screen and the states, in both themes: contrast,
//    clipping, focus, arithmetic.
// 5. uicheck must also fail a page with five planted faults.
//
// Needs react, react-dom, @types/react, @types/react-dom, typescript, esbuild and playwright(-core):
// `npm install` here, or point --modules at a node_modules folder that has them.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = 'scrolltide-ui';
const skillDir = join(root, 'skills', SKILL);
const test = join(root, '.test');
const i = process.argv.indexOf('--modules');
const modules = resolve(i > -1 ? process.argv[i + 1] : join(root, 'node_modules'));
if (!existsSync(join(modules, 'react'))) {
  console.error(`no react in ${modules}: run npm install, or pass --modules <node_modules>`);
  process.exit(2);
}

rmSync(test, { recursive: true, force: true });
mkdirSync(test, { recursive: true });

let written = 0;
for (const f of readdirSync(join(skillDir, 'patterns')).filter((f) => f.endsWith('.md'))) {
  const md = readFileSync(join(skillDir, 'patterns', f), 'utf8');
  for (const [, body] of md.matchAll(/```(?:ts|tsx|css|js)\n([\s\S]*?)\n```/g)) {
    const path = /^(?:\/\/|\/\*)\s*(src\/[\w./-]+)/.exec(body)?.[1];
    if (!path) continue;
    const out = join(test, path);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, body + '\n');
    written++;
  }
}
cpSync(join(root, 'demo'), test, { recursive: true });
execFileSync(process.platform === 'win32' ? 'cmd' : 'ln', process.platform === 'win32' ? ['/c', 'mklink', '/J', join(test, 'node_modules'), modules] : ['-s', modules, join(test, 'node_modules')], { stdio: 'ignore' });
console.log(`${written} files from patterns/, plus demo/`);

const bin = (name) => join(modules, '.bin', process.platform === 'win32' ? `${name}.cmd` : name);
const run = (cmd, args, label) => {
  try {
    execFileSync(cmd, args, { cwd: test, stdio: 'pipe', shell: process.platform === 'win32' });
    console.log(`ok    ${label}`);
  } catch (e) {
    console.error(`FAIL  ${label}\n${String(e.stdout || '')}${String(e.stderr || '')}`);
    process.exit(1);
  }
};
run(bin('tsc'), ['--noEmit', '-p', 'tsconfig.json'], 'typecheck (strict)');
run(bin('esbuild'), ['src/main.tsx', '--bundle', '--format=esm', '--jsx=automatic', '--outdir=dist', '--loader:.css=css', '--log-level=warning'], 'bundle');
// One page per thing to check: the screen and the states page, each in both themes. They differ
// only in the attributes on <html>, which demo/src/App.tsx reads.
const PAGES = [
  ['index.html', '', 'revenue screen, dark'],
  ['light.html', ' data-theme="light"', 'revenue screen, light'],
  ['states.html', ' data-demo="states"', 'states, dark'],
  ['states-light.html', ' data-demo="states" data-theme="light"', 'states, light'],
];
const html = readFileSync(join(test, 'index.html'), 'utf8');
for (const [page, attrs] of PAGES) writeFileSync(join(test, 'dist', page), html.replace('<html lang="en">', `<html lang="en"${attrs}>`));

const check = (target, out) => {
  try {
    return { code: 0, out: execFileSync(process.execPath, [join(skillDir, 'scripts', 'uicheck.mjs'), target, out], { cwd: test, encoding: 'utf8' }) };
  } catch (e) {
    return { code: e.status, out: String(e.stdout) };
  }
};

for (const [page, , what] of PAGES) {
  const good = check(join(test, 'dist', page), join(test, 'shots', page.replace('.html', '')));
  console.log(`--- ${what}\n${good.out}`);
  if (good.code !== 0) {
    console.error(`FAIL  uicheck found blocking problems (${what})`);
    process.exit(1);
  }
}

// The checker must also fail what it claims to catch: shares rounded the naive way (33 + 33 + 33),
// a total that isn't its parts, text under 3:1, a button whose focus ring was removed, and a value
// clipped mid-word with no ellipsis.
mkdirSync(join(test, 'broken'), { recursive: true });
writeFileSync(
  join(test, 'broken', 'index.html'),
  `<!doctype html><html><head><meta charset="utf-8"><title>broken</title><style>
html, body { margin: 0; background: #1b1d22; color: #eef1f5; font: 14px/1.5 system-ui; }
main { padding: 32px; display: grid; gap: 16px; max-width: 900px; }
.dim { color: #3a3d44; }
button { outline: none; padding: 10px 16px; border: 0; background: #2a2e36; color: #eef1f5; }
.cut { display: block; width: 90px; overflow: hidden; white-space: nowrap; }
.num { font-variant-numeric: tabular-nums; }
</style></head><body><main>
<h1>Broken screen</h1>
<p>Channels: <span class="num" data-share-of="split">33%</span> · <span class="num" data-share-of="split">33%</span> · <span class="num" data-share-of="split">33%</span></p>
<p>Total <span class="num" data-total-of="cart">$100</span> = <span class="num" data-part-of="cart">$40</span> + <span class="num" data-part-of="cart">$50</span></p>
<p class="dim">Barely visible label</p>
<button type="button">Export report</button>
<p><span class="cut">Northwest regional distribution centre</span></p>
</main></body></html>`,
);
const bad = check(join(test, 'broken'), join(test, 'shots-broken'));
const expected = [/shares shown sum to 99%/, /isn't the sum of its parts/, /under 3:1 contrast/, /show no focus ring/, /text cut off with no ellipsis/];
const missed = expected.filter((re) => !re.test(bad.out));
if (bad.code !== 1 || missed.length) {
  console.error(`FAIL  uicheck missed planted faults: ${missed.map(String).join(', ') || `exit code ${bad.code}`}\n${bad.out}`);
  process.exit(1);
}
console.log('ok    uicheck catches all five planted faults');
