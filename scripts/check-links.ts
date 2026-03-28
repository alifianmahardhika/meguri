/**
 * check-links.ts
 *
 * Checks every URL in src/data/links.ts and reports which ones fail.
 * For each failure it shows:
 *   - HTTP status code (or timeout / connection error)
 *   - Human-readable reason
 *   - Final URL if the request was redirected to a different domain
 *     (indicates the original page no longer exists)
 *
 * After showing results it asks for confirmation before removing
 * failed entries from the file.
 *
 * Usage:
 *   bun run check-links
 */

import { destinationLinks } from '../src/data/links';
import type { DestinationLink } from '../src/types';
import { readFileSync, writeFileSync } from 'fs';
import { createInterface } from 'readline';

const TIMEOUT_MS = 10_000;
const LINKS_FILE = new URL('../src/data/links.ts', import.meta.url).pathname;

// ── Colours ────────────────────────────────────────────────────────────────
const c = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  dim:    '\x1b[2m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
};

// ── Types ──────────────────────────────────────────────────────────────────
interface CheckResult {
  destId:   string;
  link:     DestinationLink;
  status:   number | 'timeout' | 'error';
  ok:       boolean;
  reason:   string;          // human-readable explanation
  finalUrl: string | null;   // set when redirected to a different domain
  rawError: string | null;   // raw error message for connection failures
}

// ── Human-readable reasons ─────────────────────────────────────────────────
function describeStatus(status: number | 'timeout' | 'error', rawError: string | null): string {
  if (status === 'timeout') return 'Request timed out — site may be slow or unreachable';
  if (status === 'error') {
    if (rawError?.includes('certificate') || rawError?.includes('cert'))
      return 'SSL certificate error — may still work in a browser; verify manually';
    if (rawError?.includes('Unable to connect') || rawError?.includes('ECONNREFUSED'))
      return 'Connection refused — domain may no longer exist or is blocking automated requests';
    if (rawError?.includes('typo') || rawError?.includes('ENOTFOUND'))
      return 'Domain not found — URL may be misspelled or the site has shut down';
    return 'Network error — check connection or try opening in a browser';
  }
  switch (status) {
    case 400: return 'Bad request — malformed URL';
    case 401: return 'Authentication required — page may be behind a login';
    case 403: return 'Access forbidden — site blocks automated requests; verify manually in browser';
    case 404: return 'Page not found — URL has likely moved or the site was restructured';
    case 410: return 'Gone — page was permanently removed';
    case 429: return 'Rate limited — too many requests; try again later';
    case 500: return 'Server error — site may be temporarily down; worth retrying';
    case 502: return 'Bad gateway — upstream server issue; likely temporary';
    case 503: return 'Service unavailable — site is down or under maintenance';
    default:
      if (status >= 500) return `Server-side error (${status}) — likely temporary`;
      if (status >= 400) return `Client error (${status}) — URL may be invalid`;
      return `Unexpected status ${status}`;
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────
function pad(str: string, len: number) {
  return str.length >= len ? str : str + ' '.repeat(len - str.length);
}

function sameDomain(a: string, b: string): boolean {
  try {
    return new URL(a).hostname === new URL(b).hostname;
  } catch {
    return false;
  }
}

async function checkUrl(url: string): Promise<Omit<CheckResult, 'destId' | 'link'>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    // Try HEAD first (lighter), fall back to GET if method not allowed
    let res = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; meguri-link-checker/1.0)' },
      redirect: 'follow',
    });

    if (res.status === 405) {
      res = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; meguri-link-checker/1.0)' },
        redirect: 'follow',
      });
    }

    const status = res.status;
    const ok = status >= 200 && status < 400;

    // Detect cross-domain redirect (page moved to a completely different site)
    const finalUrl = res.url !== url && !sameDomain(res.url, url) ? res.url : null;

    // A redirect to a different domain on an otherwise 200 response is suspicious
    // (e.g. domain parked, redirects to an ad page or homepage)
    const effectiveOk = ok && finalUrl === null;

    const rawError = null;
    const reason = effectiveOk
      ? 'OK'
      : finalUrl
        ? `Redirected to a different domain — original page likely removed (→ ${finalUrl})`
        : describeStatus(status, null);

    return { status, ok: effectiveOk, reason, finalUrl, rawError };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    const status = isTimeout ? 'timeout' as const : 'error' as const;
    const rawError = isTimeout ? null : msg.slice(0, 120);
    return {
      status,
      ok: false,
      reason: describeStatus(status, rawError),
      finalUrl: null,
      rawError,
    };
  } finally {
    clearTimeout(timer);
  }
}

function statusLabel(result: CheckResult): string {
  if (result.ok)                         return `${c.green}${String(result.status).padStart(3)}${c.reset}`;
  if (result.status === 'timeout')        return `${c.yellow}TIM${c.reset}`;
  if (result.status === 'error')          return `${c.yellow}ERR${c.reset}`;
  if (result.status >= 500)               return `${c.yellow}${result.status}${c.reset}`;
  return `${c.red}${result.status}${c.reset}`;
}

function prompt(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => { rl.close(); resolve(answer.trim()); });
  });
}

// ── Rewrite links.ts removing failed entries ───────────────────────────────
function rewriteLinksFile(failedKeys: Set<string>) {
  const filtered: typeof destinationLinks = {};
  for (const [destId, links] of Object.entries(destinationLinks)) {
    filtered[destId] = links.filter(
      (l) => !failedKeys.has(`${destId}::${l.url}`)
    );
  }

  const entries = Object.entries(filtered).map(([destId, links]) => {
    if (links.length === 0) return `  ${destId}: [],`;
    const maxNameLen = Math.max(...links.map((l) => l.name.length));
    const rows = links
      .map((l) => `    { name: '${l.name}',${' '.repeat(maxNameLen - l.name.length)}  url: '${l.url}' },`)
      .join('\n');
    return `  ${destId}: [\n${rows}\n  ],`;
  });

  const newSource =
    `import type { DestinationLink } from '../types';\n\n` +
    `export const destinationLinks: Record<string, DestinationLink[]> = {\n\n` +
    entries.join('\n\n') +
    `\n\n};\n`;

  writeFileSync(LINKS_FILE, newSource, 'utf8');
}

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
  const queue: Array<{ destId: string; link: DestinationLink }> = [];
  for (const [destId, links] of Object.entries(destinationLinks)) {
    for (const link of links) queue.push({ destId, link });
  }

  console.log(`\n${c.bold}Meguri link checker${c.reset}`);
  console.log(`${c.dim}Checking ${queue.length} URLs across ${Object.keys(destinationLinks).length} destinations…${c.reset}\n`);

  const results: CheckResult[] = [];

  for (const { destId, link } of queue) {
    process.stdout.write(`  ${c.dim}${pad(destId, 18)}${pad(link.name, 36)}${c.reset}`);
    const checked = await checkUrl(link.url);
    const result: CheckResult = { destId, link, ...checked };
    results.push(result);

    const label = statusLabel(result);
    const redirect = result.finalUrl ? ` ${c.cyan}→ ${result.finalUrl}${c.reset}` : '';
    console.log(`${label}${redirect}`);
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  const failed = results.filter((r) => !r.ok);
  const passed = results.filter((r) => r.ok);

  console.log(
    `\n${c.bold}Results:${c.reset} ` +
    `${c.green}${passed.length} OK${c.reset}   ` +
    `${failed.length > 0 ? c.red : c.dim}${failed.length} failed${c.reset}\n`
  );

  if (failed.length === 0) {
    console.log(`${c.green}All links look healthy.${c.reset}\n`);
    process.exit(0);
  }

  // ── Failed detail ─────────────────────────────────────────────────────────
  console.log(`${c.bold}${c.red}Failed URLs — review before removing:${c.reset}\n`);

  for (const r of failed) {
    const statusStr = r.status === 'timeout' ? 'TIMEOUT'
                    : r.status === 'error'   ? 'ERROR'
                    : `HTTP ${r.status}`;

    console.log(
      `  ${c.bold}${pad(r.destId, 18)}${c.reset}` +
      `${pad(r.link.name, 36)} ` +
      `${r.ok ? c.green : r.status >= 500 || r.status === 'timeout' || r.status === 'error' ? c.yellow : c.red}` +
      `${statusStr}${c.reset}`
    );
    console.log(`  ${''.padStart(18)}${c.dim}URL:   ${r.link.url}${c.reset}`);
    console.log(`  ${''.padStart(18)}${c.yellow}Why:   ${r.reason}${c.reset}`);
    if (r.rawError) {
      console.log(`  ${''.padStart(18)}${c.dim}Error: ${r.rawError}${c.reset}`);
    }
    console.log('');
  }

  // ── Note about yellow (server/cert) entries ───────────────────────────────
  const maybeOk = failed.filter(
    (r) => r.status === 'error' || (typeof r.status === 'number' && r.status >= 500)
  );
  if (maybeOk.length > 0) {
    console.log(
      `${c.yellow}Note:${c.reset} ${maybeOk.length} entr${maybeOk.length === 1 ? 'y' : 'ies'} ` +
      `marked yellow (server errors / SSL / connection issues) may still work in a browser.\n` +
      `Verify those manually before deciding to remove them.\n`
    );
  }

  // ── Confirm ───────────────────────────────────────────────────────────────
  const answer = await prompt(
    `${c.yellow}Remove ${failed.length} failed entr${failed.length === 1 ? 'y' : 'ies'} from links.ts?${c.reset} (y/N) `
  );

  if (answer.toLowerCase() !== 'y') {
    console.log(`\n${c.dim}No changes made.${c.reset}\n`);
    process.exit(0);
  }

  const failedKeys = new Set(failed.map((r) => `${r.destId}::${r.link.url}`));
  rewriteLinksFile(failedKeys);

  console.log(`\n${c.green}Removed ${failed.length} entr${failed.length === 1 ? 'y' : 'ies'} from src/data/links.ts.${c.reset}`);
  console.log(`${c.dim}Review the changes with: git diff src/data/links.ts${c.reset}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
