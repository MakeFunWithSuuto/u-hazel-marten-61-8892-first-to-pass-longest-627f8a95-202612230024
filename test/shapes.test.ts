// Runs main.ts as the grader does (one process per case, files in and out) on inputs shaped like the
// twelve hidden tests RULES.txt describes, and compares every line with an independent answer.
//
//   node --test test/shapes.test.ts

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const MAIN = join(import.meta.dirname, '..', 'main.ts');

let seed = 20261223;
function random(n: number): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((seed / 4294967296) * n);
}
const between = (lo: number, hi: number): number => lo + random(hi - lo + 1);
const pick = (s: string): string => s[random(s.length)];
const reverse = (s: string): string => [...s].reverse().join('');
const times = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
const word = (n: number, alphabet: string): string => times(n, () => pick(alphabet)).join('');

const PRINTABLE = times(95, (i) => String.fromCharCode(32 + i)).join('');
const LOWER = 'abcdefghijklmnopqrstuvwxyz';

function palindrome(n: number, alphabet: string): string {
  const half = word(n >> 1, alphabet);
  return half + (n % 2 ? pick(alphabet) : '') + reverse(half);
}

/** Expands around every centre: a different method from the one main.ts uses. */
function byCentres(line: string): number {
  let best = 0;
  for (let c = 0; c < 2 * line.length - 1; c++) {
    let i = c >> 1;
    let j = (c + 1) >> 1;
    while (i >= 0 && j < line.length && line[i] === line[j]) {
      i--;
      j++;
    }
    best = Math.max(best, j - i - 1);
  }
  return best;
}

/** Checks every substring, straight from the definition. For short lines only. */
function byDefinition(line: string): number {
  for (let n = line.length; n > 0; n--) {
    for (let i = 0; i + n <= line.length; i++) {
      const s = line.slice(i, i + n);
      if (s === reverse(s)) return n;
    }
  }
  return 0;
}

function run(bytes: string): { status: number | null; output: string; ms: number } {
  const dir = mkdtempSync(join(tmpdir(), 'lps-'));
  try {
    mkdirSync(join(dir, 'in'));
    mkdirSync(join(dir, 'out'));
    writeFileSync(join(dir, 'in', 'case.in'), bytes);
    const began = performance.now();
    const child = spawnSync(process.execPath, [MAIN], {
      env: { ...process.env, MAKEFUN_INPUT_DIR: join(dir, 'in'), MAKEFUN_OUTPUT_DIR: join(dir, 'out') },
    });
    const ms = performance.now() - began;
    return { status: child.status, output: readFileSync(join(dir, 'out', 'case.out'), 'utf8'), ms };
  } finally {
    rmSync(dir, { recursive: true });
  }
}

const cycle = (pattern: string, n: number): string => pattern.repeat(Math.ceil(n / pattern.length)).slice(0, n);

function fibonacci(n: number): string {
  let [a, b] = ['a', 'ab'];
  while (b.length < n) [a, b] = [b, b + a];
  return b.slice(0, n);
}

const thueMorse = (n: number): string =>
  times(n, (i) => (i.toString(2).replaceAll('0', '').length % 2 ? 'b' : 'a')).join('');

function oneOdd(n: number, at: number): string {
  const [a, b] = [pick(PRINTABLE), pick(PRINTABLE)];
  return a.repeat(at) + b + a.repeat(n - at - 1);
}

const SHAPES: Record<string, () => string[]> = {
  'all one character': () => [
    ...['q', ' ', '~'].map((c) => c.repeat(5000)),
    ...times(7, () => pick(PRINTABLE).repeat(between(999, 5000))),
    ...times(240, () => pick(PRINTABLE).repeat(between(1, 60))),
  ],
  'brief-like lines': () =>
    times(400, () => word(between(0, 20), LOWER) + palindrome(between(3, 20), LOWER) + word(between(0, 20), LOWER)),
  'case and symbols': () => [
    'Abba', 'abcCBA', '^a$', '^#$#^', '$#@|\\`~{}"\'', 'A man, a plan, a canal: Panama',
    ...times(834, () => word(between(1, 120), 'aAbB^$#@|\\`~{}"\' ,')),
  ],
  'edge palindromes': () =>
    times(312, (i) => {
      const n = i < 12 ? between(2000, 5000) : between(3, 150);
      const core = palindrome(between(Math.ceil(n / 2), n), LOWER);
      const rest = word(n - core.length, LOWER);
      return i % 2 ? core + rest : rest + core;
    }),
  'empty and tiny lines': () => ['', ...times(2998, () => (random(2) ? '' : word(between(1, 4), 'aB1 ,'))), ''],
  'even-length winners': () =>
    times(308, (i) => word(i % 9, LOWER) + palindrome(2 * (i < 8 ? between(500, 2490) : between(2, 95)), LOWER)),
  'many short lines': () => times(20000, () => word(random(13) ? between(1, 60) : 0, PRINTABLE.slice(40, 41 + random(6)))),
  'odd-length winners': () =>
    times(308, (i) => word(i % 9, LOWER) + palindrome(2 * (i < 8 ? between(500, 2490) : between(1, 95)) + 1, LOWER)),
  'one character among repeats': () =>
    times(268, (i) => {
      const n = i < 8 ? between(4400, 5000) : between(3, 200);
      return oneOdd(n, i < 8 ? between(n >> 2, Math.floor(n * 0.4)) : random(n));
    }),
  'periodic lines': () => [
    cycle('ab', 5000), cycle('abc', 5000), cycle('aab', 5000), cycle('abcb', 5000), fibonacci(5000), thueMorse(5000),
    ...times(200, () => cycle(word(between(2, 6), LOWER), between(2, 200))),
  ],
  spaces: () =>
    times(800, () => ' '.repeat(random(20)) + word(random(40), 'ab ') + palindrome(random(150), 'abc  ') + ' '.repeat(random(20))),
  'whole-line palindromes': () =>
    times(408, (i) => {
      const line = palindrome(i < 8 ? between(1499, 5000) : between(3, 120), LOWER);
      return i < 308 ? line : i % 2 ? line + pick(LOWER) : pick(LOWER) + line;
    }),
};

for (const [name, make] of Object.entries(SHAPES)) {
  test(name, (t) => {
    const lines = make();
    const { status, output, ms } = run(lines.map((line) => line + '\n').join(''));
    assert.equal(status, 0);
    const expected = lines.map((line) => {
      const answer = byCentres(line);
      if (line.length <= 60) assert.equal(answer, byDefinition(line), `the two oracles disagree on ${JSON.stringify(line)}`);
      return answer;
    });
    assert.equal(output, expected.join('\n') + '\n');
    t.diagnostic(`${lines.length} lines in ${ms.toFixed(0)} ms`);
  });
}

test('every line of up to 8 characters over two letters', () => {
  const lines = times(9, (n) => times(2 ** n, (i) => (n ? i.toString(2).padStart(n, '0') : ''))).flat();
  assert.equal(run(lines.join('\n') + '\n').output, lines.map(byDefinition).join('\n') + '\n');
});

test('the largest input the rules allow: 1,000,000 bytes', (t) => {
  const { status, output, ms } = run(('a'.repeat(4999) + '\n').repeat(200));
  assert.equal(status, 0);
  assert.equal(output, '4999\n'.repeat(200));
  t.diagnostic(`${ms.toFixed(0)} ms`);
});
