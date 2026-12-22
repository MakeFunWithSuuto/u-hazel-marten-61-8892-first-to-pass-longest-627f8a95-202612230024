// Longest palindromic substring length, one integer per input line.
// Reads <id>.in from /input and writes <id>.out to /output.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const LF = 10;

// Scratch space shared by every line. Characters sit at odd cells; the even cells are gaps and stay 0.
let cells = new Uint8Array(0);
let radius = new Int32Array(0);

function reserve(size: number): void {
  if (size <= cells.length) return;
  cells = new Uint8Array(2 * size);
  radius = new Int32Array(2 * size);
}

/**
 * Manacher's algorithm over bytes[start, end), with a gap before, between and after the characters.
 * Two mirrored cells are both characters or both gaps, so no byte in a line can be mistaken for a gap.
 */
function longestPalindrome(bytes: Uint8Array, start: number, end: number): number {
  const size = 2 * (end - start) + 1;
  reserve(size);
  for (let i = start; i < end; i++) cells[2 * (i - start) + 1] = bytes[i];

  let center = 0;
  let right = 0;
  let best = 0;
  for (let i = 0; i < size; i++) {
    let r = i < right ? Math.min(right - i, radius[2 * center - i]) : 0;
    while (i - r - 1 >= 0 && i + r + 1 < size && cells[i - r - 1] === cells[i + r + 1]) r++;
    radius[i] = r;
    if (i + r > right) {
      center = i;
      right = i + r;
    }
    if (r > best) best = r;
  }
  return best;
}

function solve(bytes: Uint8Array): string {
  const answers: number[] = [];
  let start = 0;
  while (start < bytes.length) {
    const lf = bytes.indexOf(LF, start);
    const end = lf === -1 ? bytes.length : lf;
    answers.push(longestPalindrome(bytes, start, end));
    start = end + 1;
  }
  return answers.join('\n') + '\n';
}

for (const file of readdirSync(INPUT_DIR)) {
  if (!file.endsWith('.in')) continue;
  const answer = solve(readFileSync(join(INPUT_DIR, file)));
  writeFileSync(join(OUTPUT_DIR, file.slice(0, -3) + '.out'), answer);
}
