# NOTES — last-line deduper

## Round 1: design

Spec: byte-exact dedup keeping each distinct line at its LAST occurrence,
output order = order of last occurrences. LF only, single trailing LF in and
out. Lines compared byte-exact (no trim/case-fold). BOM stays part of line 1.
Empty lines are lines. Single-line stays as-is. Empty input => empty output.

Grader: `node /bot/main.ts`, no args, cwd not repo. Read the only `.in` file in
`/input` (env `MAKEFUN_INPUT_DIR` override), write `/output/<same-id>.out`
(env `MAKEFUN_OUTPUT_DIR` override, default exactly `/input` and `/output`).
Create output dir if needed.

Plan (clean reverse-Set baseline, per brief):
1. readFileSync the one `.in` file (find via readdirSync).
2. If buffer length 0 => write empty output, done.
3. Decode once with `buf.toString('utf8')` (BOM becomes U+FEFF, preserved).
4. `split('\n')` — final LF yields one trailing `''`; `pop()` it.
5. Iterate index from last line to 0; keep first-seen-from-end using a
   `Set` of exact strings; push kept lines to an array (reverse order).
6. `kept.reverse()` then `kept.join('\n') + '\n'`, writeFileSync once.
7. mkdirSync output dir with `{ recursive: true }` before writing.

Notes:
- Exact string keys only (tests include 32-bit hash collisions and
  same-length/same-ends lines) — no hash-only dedup.
- No per-line regex/trim/concat in the hot loop.
- Output name derived from the input file basename (`basename(inputFile)`
  then `.in` -> `.out`).

## Round 2: correction + finalization

Fix in verify.mjs: the previous run reused a single `in/` dir, so `.in` files
accumulated and main picked the first (wrong file). Fix: use a FRESH in/out
dir pair per case (kit and synthetics), and also compare kit outputs against
the reference `.out` files byte-exactly (not the re-computed dedup, to guard
against a ref bug hiding a main bug). p1-practice still timed.

main.ts final: same reverse-Set algorithm, but output name derived cleanly via
`basename(inName).replace(/\.in$/, '.out')` (no `split('/')`), and mkdirSync
hoisted before the empty-input branch (so empty input also gets its output dir
created). No hash-only dedup; exact string keys throughout.

## Round 3: final constraint-by-constraint verification

Ran `node verify.mjs` (15 cases) + a manual truly-empty-input check.

1. Reads only `.in` in /input, writes `/output/<same-id>.out` — OK (basename).
2. Env override MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR — OK (all runs used it).
3. Output dir created if missing — OK (mkdirSync recursive, hoisted).
4. LF-only, single trailing LF in & out — OK (ex1/ex2/ex3/ex4/ex5 + synthetics).
5. Each distinct line once, at LAST occurrence, order = last-occurrence order —
   OK (all-differ, all-same, empty-dup, trailing-space, case).
6. Byte-exact compare (no trim/case-fold): trailing-space, case,
   composed-vs-decomposed e-acute all distinct — OK.
7. BOM preserved as part of line 1 — OK (bom-first).
8. Empty lines are lines — OK (empty-dup, single-empty).
9. Single-line input stays as-is — OK (ex5-one-line, single-empty).
10. Empty input => empty output — OK (manual: 0-byte out, dir created).
11. Speed: p1-practice (4.1MB) 1304.5ms incl Node start, under 2.3s cap.

All 15 verify cases byte-exact, 0 failures; avg 406.7ms/case.


