# First to Pass: Longest Palindromic Substring

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/MakeFunWithSuuto/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95-202612230024/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/MakeFunWithSuuto/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95-202612230024/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

A Node 22 entry for [First to Pass: Longest Palindromic Substring](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95) on make.fun. For each line of the input it writes the length of the line's longest palindromic substring.

## How it works

`main.ts` reads each `<id>.in` in `/input` and writes `<id>.out` to `/output`. `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` override the two directories.

- It works on the file's bytes and splits at LF only. Spaces, punctuation and letter case all count, an empty line answers 0, and nothing after the last LF is a line.
- Manacher's algorithm finds the answer in time linear in the line's length. It puts a gap between characters so that odd and even lengths are one case. A gap is only ever compared with another gap, and the ends are checked by index, so there is no marker character that a line could also hold.
- The two scratch arrays are shared by all lines and grow when a longer line needs them.

It uses only Node's built-in modules.

## Run it

```sh
MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Test it

```sh
node --test test/shapes.test.ts
```

The tests build inputs in the twelve shapes the rules describe, run `main.ts` in its own process on each, and compare every line with an expand-around-centre answer. Lines of up to 60 characters are also checked substring by substring. Two more tests cover every two-letter line of up to 8 characters and a 1,000,000-byte input.

## License

MIT
