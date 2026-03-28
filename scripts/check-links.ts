/**
 * check-links.ts
 *
 * Checks every URL in src/data/links.ts and reports which ones fail.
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
  destId:  string;
  link:    DestinationLink;
  status:  number | 'timeout' | 'error';
  ok:      boolean;
  detail?: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────
function pad(str: string, len: number) {
  return str.length >= len ? str : str + ' '.repeat(len - str.length);
}

async function checkUrl(url: string): Promise<{ status: number | 'timeout' | 'error'; detail?: string }> {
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

    return { status: res.status };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { status: 'timeout', detail: `>${TIMEOUT_MS / 1000}s` };
    }
    const msg = err instanceof Error ? err.message : String(err);
    return { status: 'error', detail: msg.slice(0, 60) };
  } finally {
    clearTimeout(timer);
  }
}

function statusLabel(result: CheckResult): string {
  if (result.ok) return `${c.green}${String(result.status).padStart(3)}${c.reset}`;
  if (result.status === 'timeout') return `${c.yellow}TIM${c.reset}`;
  if (result.status === 'error')   return `${c.yellow}ERR${c.reset}`;
  return `${c.red}${String(result.status).padStart(3)}${c.reset}`;
}

function prompt(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => { rl.close(); resolve(answer.trim()); });
  });
}

// ── Rewrite links.ts removing failed entries ───────────────────────────────
function rewriteLinksFile(failedKeys: Set<string>) {
  const source = readFileSync(LINKS_FILE, 'utf8');

  // Build filtered data
  const filtered: typeof destinationLinks = {};
  for (const [destId, links] of Object.entries(destinationLinks)) {
    filtered[destId] = links.filter(
      (l) => !failedKeys.has(`${destId}::${l.url}`)
    );
  }

  // Regenerate the file content
  const entries = Object.entries(filtered).map(([destId, links]) => {
    if (links.length === 0) {
      return `  ${destId}: [],`;
    }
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
  // Flatten all links with their destination id
  const queue: Array<{ destId: string; link: DestinationLink }> = [];
  for (const [destId, links] of Object.entries(destinationLinks)) {
    for (const link of links) {
      queue.push({ destId, link });
    }
  }

  console.log(`\n${c.bold}Meguri link checker${c.reset}`);
  console.log(`${c.dim}Checking ${queue.length} URLs across ${Object.keys(destinationLinks).length} destinations…${c.reset}\n`);

  const results: CheckResult[] = [];

  for (const { destId, link } of queue) {
    process.stdout.write(`  ${c.dim}${pad(destId, 18)}${pad(link.name, 36)}${c.reset}`);
    const { status, detail } = await checkUrl(link.url);
    const ok = typeof status === 'number' && status >= 200 && status < 400;
    const result: CheckResult = { destId, link, status, ok, detail };
    results.push(result);

    const label = statusLabel(result);
    const extra = detail ? ` ${c.dim}(${detail})${c.reset}` : '';
    console.log(`${label}${extra}`);
  }

  // ── Summary ──────────────────────────────────────────────────────────────
  const failed  = results.filter((r) => !r.ok);
  const passed  = results.filter((r) => r.ok);

  console.log(`\n${c.bold}Results:${c.reset} ${c.green}${passed.length} OK${c.reset}   ${failed.length > 0 ? c.red : c.dim}${failed.length} failed${c.reset}\n`);

  if (failed.length === 0) {
    console.log(`${c.green}All links look healthy.${c.reset}\n`);
    process.exit(0);
  }

  // ── Show failed ───────────────────────────────────────────────────────────
  console.log(`${c.bold}${c.red}Failed URLs:${c.reset}`);
  for (const r of failed) {
    const label = r.status === 'timeout' ? 'TIMEOUT'
                : r.status === 'error'   ? 'ERROR'
                : `HTTP ${r.status}`;
    console.log(`  ${c.red}${pad(label, 10)}${c.reset} ${pad(r.destId, 18)} ${pad(r.link.name, 36)} ${c.dim}${r.link.url}${c.reset}`);
    if (r.detail) console.log(`             ${c.dim}${r.detail}${c.reset}`);
  }

  // ── Confirm ───────────────────────────────────────────────────────────────
  console.log('');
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
