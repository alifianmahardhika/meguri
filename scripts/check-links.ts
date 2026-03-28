/**
 * check-links.ts
 *
 * Checks every UNVERIFIED URL in src/data/links.ts.
 * Links marked  verified: true  are skipped — they were already
 * manually confirmed and won't be re-checked until the flag is removed.
 *
 * After showing results it offers two actions:
 *   1. Mark all passing links as  verified: true  in links.ts
 *   2. Remove all failed links from links.ts
 *
 * Usage:
 *   bun run check-links
 */

import { destinationLinks } from '../src/data/links';
import type { DestinationLink } from '../src/types';
import { writeFileSync } from 'fs';
import { createInterface } from 'readline';
import { fileURLToPath } from 'url';

const TIMEOUT_MS = 10_000;
const LINKS_FILE = fileURLToPath(new URL('../src/data/links.ts', import.meta.url));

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
  reason:   string;
  finalUrl: string | null;
  rawError: string | null;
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
  try { return new URL(a).hostname === new URL(b).hostname; }
  catch { return false; }
}

async function checkUrl(url: string): Promise<Omit<CheckResult, 'destId' | 'link'>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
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
    const finalUrl = res.url !== url && !sameDomain(res.url, url) ? res.url : null;
    const effectiveOk = ok && finalUrl === null;
    const reason = effectiveOk
      ? 'OK'
      : finalUrl
        ? `Redirected to a different domain — original page likely removed (→ ${finalUrl})`
        : describeStatus(status, null);
    return { status, ok: effectiveOk, reason, finalUrl, rawError: null };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    const status = isTimeout ? 'timeout' as const : 'error' as const;
    const rawError = isTimeout ? null : msg.slice(0, 120);
    return { status, ok: false, reason: describeStatus(status, rawError), finalUrl: null, rawError };
  } finally {
    clearTimeout(timer);
  }
}

function statusLabel(result: CheckResult): string {
  if (result.ok) return `${c.green}${String(result.status).padStart(3)}${c.reset}`;
  if (result.status === 'timeout')                                    return `${c.yellow}TIM${c.reset}`;
  if (result.status === 'error')                                      return `${c.yellow}ERR${c.reset}`;
  if (typeof result.status === 'number' && result.status >= 500)     return `${c.yellow}${result.status}${c.reset}`;
  return `${c.red}${result.status}${c.reset}`;
}

function prompt(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => { rl.close(); resolve(answer.trim()); });
  });
}

// ── Rewrite links.ts with updated data ────────────────────────────────────
function rewriteLinksFile(updated: typeof destinationLinks) {
  const entries = Object.entries(updated).map(([destId, links]) => {
    if (links.length === 0) return `  '${destId}': [],`;
    const rows = links.map((l) => {
      const verified = l.verified ? ', verified: true' : '';
      return `    { name: '${l.name}', url: '${l.url}'${verified} },`;
    }).join('\n');
    return `  '${destId}': [\n${rows}\n  ],`;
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
  // Separate verified from unverified
  const verified: Array<{ destId: string; link: DestinationLink }> = [];
  const queue:    Array<{ destId: string; link: DestinationLink }> = [];

  for (const [destId, links] of Object.entries(destinationLinks)) {
    for (const link of links) {
      (link.verified ? verified : queue).push({ destId, link });
    }
  }

  const totalLinks = verified.length + queue.length;

  console.log(`\n${c.bold}Meguri link checker${c.reset}`);
  console.log(
    `${c.dim}${totalLinks} total links — ` +
    `${c.green}${verified.length} verified (skipped)${c.dim}, ` +
    `${queue.length} unverified (checking)…${c.reset}\n`
  );

  if (queue.length === 0) {
    console.log(`${c.green}All links are verified. Nothing to check.${c.reset}`);
    console.log(`${c.dim}Remove  verified: true  from any entry to re-check it.${c.reset}\n`);
    process.exit(0);
  }

  // ── Check unverified links ────────────────────────────────────────────────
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

  const failed = results.filter((r) => !r.ok);
  const passed = results.filter((r) => r.ok);

  console.log(
    `\n${c.bold}Results:${c.reset} ` +
    `${c.green}${passed.length} passed${c.reset}   ` +
    `${failed.length > 0 ? c.red : c.dim}${failed.length} failed${c.reset}   ` +
    `${c.dim}${verified.length} skipped (verified)${c.reset}\n`
  );

  // ── Failed detail ─────────────────────────────────────────────────────────
  if (failed.length > 0) {
    console.log(`${c.bold}${c.red}Failed URLs — review before removing:${c.reset}\n`);
    for (const r of failed) {
      const statusStr = r.status === 'timeout' ? 'TIMEOUT'
                      : r.status === 'error'   ? 'ERROR'
                      : `HTTP ${r.status}`;
      const color = typeof r.status === 'number' && r.status >= 500 || r.status === 'timeout' || r.status === 'error'
        ? c.yellow : c.red;
      console.log(`  ${c.bold}${pad(r.destId, 18)}${c.reset}${pad(r.link.name, 36)} ${color}${statusStr}${c.reset}`);
      console.log(`  ${''.padStart(18)}${c.dim}URL:   ${r.link.url}${c.reset}`);
      console.log(`  ${''.padStart(18)}${c.yellow}Why:   ${r.reason}${c.reset}`);
      if (r.rawError) console.log(`  ${''.padStart(18)}${c.dim}Error: ${r.rawError}${c.reset}`);
      console.log('');
    }

    const maybeOk = failed.filter(
      (r) => r.status === 'error' || (typeof r.status === 'number' && r.status >= 500)
    );
    if (maybeOk.length > 0) {
      console.log(
        `${c.yellow}Note:${c.reset} ${maybeOk.length} entr${maybeOk.length === 1 ? 'y' : 'ies'} ` +
        `marked yellow may still work in a browser — verify manually first.\n`
      );
    }
  }

  // ── Action 1: mark passing links as verified ──────────────────────────────
  if (passed.length > 0) {
    const ans1 = await prompt(
      `${c.green}Mark ${passed.length} passing link${passed.length === 1 ? '' : 's'} as verified: true?${c.reset} (y/N) `
    );

    if (ans1.toLowerCase() === 'y') {
      const passedKeys = new Set(passed.map((r) => `${r.destId}::${r.link.url}`));
      const updated: typeof destinationLinks = {};
      for (const [destId, links] of Object.entries(destinationLinks)) {
        updated[destId] = links.map((l) =>
          passedKeys.has(`${destId}::${l.url}`) ? { ...l, verified: true } : l
        );
      }
      rewriteLinksFile(updated);
      console.log(`${c.green}Marked ${passed.length} link${passed.length === 1 ? '' : 's'} as verified.${c.reset}`);
    }
    console.log('');
  }

  // ── Action 2: remove failed links ────────────────────────────────────────
  if (failed.length > 0) {
    const ans2 = await prompt(
      `${c.red}Remove ${failed.length} failed link${failed.length === 1 ? '' : 's'} from links.ts?${c.reset} (y/N) `
    );

    if (ans2.toLowerCase() === 'y') {
      const failedKeys = new Set(failed.map((r) => `${r.destId}::${r.link.url}`));
      // Re-read current state (may have been updated in action 1)
      const { destinationLinks: fresh } = await import('../src/data/links.ts?t=' + Date.now());
      const updated: typeof destinationLinks = {};
      for (const [destId, links] of Object.entries(fresh as typeof destinationLinks)) {
        updated[destId] = links.filter((l: DestinationLink) => !failedKeys.has(`${destId}::${l.url}`));
      }
      rewriteLinksFile(updated);
      console.log(`${c.green}Removed ${failed.length} link${failed.length === 1 ? '' : 's'} from src/data/links.ts.${c.reset}`);
    } else {
      console.log(`${c.dim}No links removed.${c.reset}`);
    }
    console.log('');
  }

  console.log(`${c.dim}Review changes: git diff src/data/links.ts${c.reset}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
