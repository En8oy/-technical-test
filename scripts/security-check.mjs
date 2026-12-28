#!/usr/bin/env node
/**
 * Supply-chain & vulnerability gate (`npm run security`, also run by .github/workflows/security.yml).
 *
 * 1. Known vulnerabilities (npm advisory DB): fail on high+ in production deps, critical anywhere.
 * 2. Registry signatures: every installed package must be signed by the npm registry (tampering).
 * 3. Lockfile sources: every package must come from registry.npmjs.org over https
 *    (blocks lockfile injection / git or tarball URLs).
 * 4. Install scripts: packages that run code on `npm install` are the usual malware vector, so only
 *    the ones in INSTALL_SCRIPT_ALLOWLIST may have them. A new one fails until reviewed and added.
 * 5. Known malicious packages (OSV `MAL-*` advisories, OpenSSF): only when `osv-scanner` is on PATH
 *    or OSV_SCANNER points to it (CI downloads it; locally it's skipped with a note).
 *
 * No tool can see a true 0-day. Scheduled runs re-check unchanged code against new advisories.
 * Needs node_modules (`npm ci --ignore-scripts` is enough and safer).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** Reviewed packages allowed to run install scripts. Add an entry only after reading what it runs. */
const INSTALL_SCRIPT_ALLOWLIST = new Set([
  '@parcel/watcher', // native file watcher (Metro); builds/loads a prebuilt binary
]);
const REGISTRY = 'https://registry.npmjs.org/';

const failures = [];
const step = (name, fn) => {
  process.stdout.write(`• ${name}… `);
  try {
    const note = fn();
    console.log(note ? `ok (${note})` : 'ok');
  } catch (e) {
    console.log('FAIL');
    failures.push(`${name}: ${e.message}`);
  }
};
const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const audit = (args, level) => {
  const r = run('npm', ['audit', '--json', ...args]);
  const v = JSON.parse(r.stdout || '{}').metadata?.vulnerabilities;
  if (!v) throw new Error(r.stderr.trim() || 'npm audit returned no data');
  const order = ['low', 'moderate', 'high', 'critical'];
  const blocking = order.slice(order.indexOf(level)).reduce((n, s) => n + (v[s] ?? 0), 0);
  const summary = order.map((s) => `${v[s] ?? 0} ${s}`).join(', ');
  if (blocking) throw new Error(`${summary}. Run \`npm audit${args.length ? ' ' + args.join(' ') : ''}\``);
  return summary;
};

step('npm audit (production, high+)', () => audit(['--omit=dev'], 'high'));
step('npm audit (all deps, critical)', () => audit([], 'critical'));

step('registry signatures', () => {
  const r = run('npm', ['audit', 'signatures']);
  if (r.status !== 0) throw new Error((r.stdout + r.stderr).trim().split('\n').slice(0, 8).join(' | '));
  return r.stdout.match(/(\d+) packages? have verified registry signatures/)?.[0];
});

step('lockfile sources', () => {
  const { packages } = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  const bad = Object.entries(packages)
    .filter(([path, p]) => path && p.resolved && !p.resolved.startsWith(REGISTRY))
    .map(([path, p]) => `${path.replace(/^.*node_modules\//, '')} → ${p.resolved}`);
  const unpinned = Object.entries(packages).filter(([path, p]) => path && p.resolved && !p.integrity);
  if (bad.length) throw new Error(`not from ${REGISTRY}: ${bad.slice(0, 5).join(', ')}`);
  if (unpinned.length)
    throw new Error(
      `missing integrity hash: ${unpinned
        .map(([p]) => p)
        .slice(0, 5)
        .join(', ')}`,
    );
  return `${Object.keys(packages).length - 1} entries`;
});

step('install scripts allowlist', () => {
  const selector = ':attr(scripts, [preinstall]), :attr(scripts, [install]), :attr(scripts, [postinstall])';
  const found = JSON.parse(execFileSync('npm', ['query', selector], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
  const names = [...new Set(found.map((p) => p.name))];
  const unknown = names.filter((n) => !INSTALL_SCRIPT_ALLOWLIST.has(n));
  if (unknown.length) {
    throw new Error(`new packages with install scripts: ${unknown.join(', ')}. Review them, then add to the allowlist`);
  }
  return names.join(', ') || 'none';
});

step('known malicious packages (OSV MAL-*)', () => {
  const bin = process.env.OSV_SCANNER || 'osv-scanner';
  const r = run(bin, ['scan', 'source', '--lockfile=package-lock.json', '--format=json']);
  if (r.error) {
    if (process.env.CI) throw new Error(`osv-scanner not available (${r.error.message})`);
    return 'skipped: osv-scanner not installed (CI runs it)';
  }
  if (r.status !== 0 && r.status !== 1) throw new Error(r.stderr.trim().split('\n').pop()); // 1 = vulns found
  const results = JSON.parse(r.stdout || '{}').results ?? [];
  const pkgs = results.flatMap((res) => res.packages ?? []);
  const malicious = pkgs.flatMap((p) =>
    (p.vulnerabilities ?? [])
      .filter((v) => v.id.startsWith('MAL-'))
      .map((v) => `${p.package.name}@${p.package.version} (${v.id})`),
  );
  if (malicious.length) throw new Error(`MALICIOUS: ${malicious.join(', ')}. Remove them and rotate any secrets`);
  return `${pkgs.length} vulnerable packages reported, none malicious (CVEs are gated by npm audit)`;
});

if (failures.length) {
  console.error(`\n✖ Security check failed:\n${failures.map((f) => `  - ${f}`).join('\n')}`);
  process.exit(1);
}
console.log('\n✔ Security check passed');
