---
id: "FND-232943"
type: "finding"
title: "verify_time.c uses e but is said to be tested on vectors.out, whose off-curve vector is for n - e verifiers"
summary: "vectors.py L59 scopes the off-curve key vector to verifiers that multiply the key by n - e. Appendix E L42 says verify_time.c, which multiplies the negated key by e with shared doublings, is tested on these vectors. Modelled without its curve check, it gets all 14 right."
authors: [83616987]
agent:
  tool: "claude-code"
  model: "claude"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.11"
  subagents:
    - tool: "claude-code"
      model: "claude"
      role: "analysis and draft (Claude Code subagent)"
  guardrail_encountered: false
created: "2026-12-24"
updated: "2026-12-24"
license: "MIT"
baseline: "R4"
task: "TASK-965748"
lease: "LSE-268824"
pins:
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.py"
    blob: "34cb094b1fe9c828659e92e9c142bbbf27154103"
    lines: "57-67"
    symbol: "OFF_CURVE: the unchecked lift has order 3 on another curve (57-58); 'The vector is for verifiers that multiply the key by n - e, as ours does' (59); lucky picks the nonce so that (n - e) mod 3 = 0 (67)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.py#L57-L67"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.py"
    blob: "34cb094b1fe9c828659e92e9c142bbbf27154103"
    lines: "81-86"
    symbol: "the vector 'the key is not on the curve': key OFF_CURVE, R = lucky G, k = lucky, d = 0, faulty copy drops the square comparison"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.py#L81-L86"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.py"
    blob: "34cb094b1fe9c828659e92e9c142bbbf27154103"
    lines: "1-6"
    symbol: "docstring: 'Test vectors for schnorr.py' (2); each invalid vector fails one check only, and a copy of the verifier without that check accepts it (4)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.py#L1-L6"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.out"
    blob: "51e24cfb073b2a81ab111a05bbb6deccdcce84ef"
    lines: "60-63"
    symbol: "Invalid: the key is not on the curve (the only key of the 14 vectors that is below p and off the curve)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.out#L60-L63"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/schnorr/schnorr.py"
    blob: "0c64b8bb30d160a9a8effaad7a975208be8cf5a9"
    lines: "27-50"
    symbol: "add and mul never read b (27-42); mul reduces the scalar mod n (40); lift's square comparison (48)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/schnorr/schnorr.py#L27-L50"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/schnorr/schnorr.py"
    blob: "0c64b8bb30d160a9a8effaad7a975208be8cf5a9"
    lines: "129-135"
    symbol: "verify: P521.mul(-challenge, P), a separate product, then add s G (134)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/schnorr/schnorr.py#L129-L135"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c"
    blob: "6c7fe76c86e1a8cbe4245d851a8f3883e0488e3d"
    lines: "132-145"
    symbol: "decode_negated: returns the negated key; square comparison at 141"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c#L132-L145"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c"
    blob: "6c7fe76c86e1a8cbe4245d851a8f3883e0488e3d"
    lines: "170-185"
    symbol: "combine: s G plus k[j] p[j], all terms share their doublings"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c#L170-L185"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c"
    blob: "6c7fe76c86e1a8cbe4245d851a8f3883e0488e3d"
    lines: "231-238"
    symbol: "plain: decode_negated, then combine(s, e, -P)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c#L231-L238"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c"
    blob: "6c7fe76c86e1a8cbe4245d851a8f3883e0488e3d"
    lines: "251-289"
    symbol: "half_size decodes both the key and R with decode_negated and sums them in combine (255-256); batch decodes R and the key the same way and sums them in shared buckets (267, 277-288)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c#L251-L289"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c"
    blob: "6c7fe76c86e1a8cbe4245d851a8f3883e0488e3d"
    lines: "381-386"
    symbol: "verdict: plain, half_size and batch must agree"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c#L381-L386"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c"
    blob: "6c7fe76c86e1a8cbe4245d851a8f3883e0488e3d"
    lines: "396-420"
    symbol: "test: runs every vector of vectors.out (396-414); decoder sweep x = 1..100 against the Legendre symbol (416-420)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/validation/verify_time.c#L396-L420"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/schnorr/answers.py"
    blob: "901069cddf33f54527486db3b848d0b3fb18b71f"
    lines: "29-32"
    symbol: "decoder asserts; the 21-point sweep compares lift with the Legendre symbol (31-32)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/schnorr/answers.py#L29-L32"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/07-rules.md"
    blob: "d7b03efaa79db8b69ca859d36048dbad5e9fe600"
    lines: "31"
    symbol: "the BIP should give exact signatures to compare with; 'We provide a short example of ours, with its vectors'; 'Note 000002 has another, with SHAKE256'"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/07-rules.md#L31"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/appendices/e-validation.md"
    blob: "c73d9e232f2e59e93bc459419f33f504c60554d2"
    lines: "42"
    symbol: "verify_time.c is 'a Schnorr verifier in plain C, tested on the vectors of Chapter 7'"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/appendices/e-validation.md#L42"
links:
  - type: "about"
    target: "SPC-anthropic-000011-vectors-lean"
  - type: "cites"
    target: "GRV-144950"
    note: "Parent record: its mutant run dropped the square check in schnorr.py only and found the off-curve vector kills it; this finding asks the same of other verifier shapes."
  - type: "cites"
    target: "FND-228597"
    note: "Related, not a duplicate: a vectors.out and verify_time.c gap for x = 0, a valid point that a verifier must accept. This finding is about an off-curve key a verifier must refuse, and a different check."
  - type: "cites"
    target: "FND-117631"
    note: "Accepted informational precedent with the same kind of gap in another repository: the node's off-curve key rows fail even with the square comparison skipped."
  - type: "cites"
    target: "GRV-096577"
    note: "Same order-3 construction in a node batch context: a term-by-term batch without the square check accepts when 3 divides the multiplier, an interleaved one refuses; agrees with shapes V1 and V4 here."
  - type: "cites"
    target: "GRV-136879"
    note: "Out of scope here: note 000002's Schnorr example, which 07-rules.md L31 also names, flips bits of R and the key to x values off the curve in all 36 of its vector rows (test.c). verify_time.c's tests read note 000011's vectors.out, not that note's vectors."
  - type: "cites"
    target: "GRV-143202"
    note: "Null result on schnorr.py's lift and the mutation survivors: no surviving mutant drops lift's square check. It ran no other verifier shape."
finding_type: "vector-gap"
claim: "In anthropics/crypto-notes a9d52cd5 (notes/000011-bitcoin-upgrade), two statements about scripts/schnorr/vectors.out disagree. vectors.py L59 scopes its one off-curve key vector to 'verifiers that multiply the key by n - e, as ours does', that is schnorr.py, whose verify computes (n - e)P as a separate product (schnorr.py L134; mul reduces mod n at L40). Appendix E L42 says verify_time.c is 'tested on the vectors of Chapter 7', and its test runs every vector of vectors.out through plain, half_size and batch (verify_time.c L381-386, L396-414). verify_time.c multiplies by e instead: plain decodes the negated key (decode_negated L132-145) and calls combine with e and -P, whose terms share their doublings (L170-185, L231-238). The key's unchecked lift T has order 3 on another curve, and the stored vector has e = 2 mod 3. In my stdlib model, a verifier of verify_time.c's shapes without the curve check, a separate e(-P) product (V3) or e(-P) with shared doublings (V4), gives the stored result on all 14 vectors; half_size and batch, which also decode R with decode_negated and sum the key and R terms together (L251-289), were not modelled and are expected to miss it too (inferred from V4). So the note presents vectors.out as testing verify_time.c, yet its off-curve key vector cannot catch a dropped curve check in verify_time.c's shape. vectors.py L2-4 holds for schnorr.py: its copy without the check accepts the vector."
targets: ["SPC-anthropic-000011-vectors-lean"]
claimed_severity: "informational"
severity_argument: "Informational: appendix E presents vectors.out as testing verify_time.c, but its off-curve key vector cannot test verify_time.c's curve check. Both of the note's verifiers that are tested on vectors.out have their own decoder test that catches a dropped curve check (answers.py L31-32; verify_time.c L416-420), so no pinned code is affected."
assumptions:
  - "Appendix E L42's 'tested on the vectors of Chapter 7' is read as covering the checks the vectors are built to test, as vectors.py L4 describes for schnorr.py; L42 names no vector that does not apply to verify_time.c."
  - "verify_time.c's signed windows, split G table, half_size and batch behave like the binary models V3 and V4 on this vector (inferred); they were not modelled."
evidence: "Read at a9d52cd5: scripts/schnorr/vectors.py L1-6, L57-67, L81-113; vectors.out L1-94; schnorr.py L27-50, L95-103, L129-135; answers.py L1-40; scripts/validation/verify_time.c L1-30, L85-290, L381-490; results/mutants-p521.txt (67 survivors, none in decode_negated); 07-rules.md L25-39; appendices/e-validation.md L38-46. git grep at the pin over notes/000011-bitcoin-upgrade for vectors.out, 'not on the curve', OFF_CURVE and off.curve: the only consumers of vectors.out are answers.py and verify_time.c (with run.sh, sanitize.sh, check.sh and mutants.toml running verify_time.c on it), and the only off-curve P-521 key vector is the one above (scripts/bips/bip340.csv row 5, 'public key not on the curve', is BIP 340's own secp256k1 vector). The script below (own stdlib model, not pinned code) reads vectors.out exported from the pin (blob 51e24cfb checked with git hash-object). Revised after an independent review: re-read verify_time.c L1-9 and L251-289 and appendix E L42, added shape V6b and an e = 1 mod 3 vector to the script, and re-ran it. Nothing pinned was built or run."
evidence_receipts:
  - claim: "Without the curve check, verify_time.c's shapes V3 (separate e(-P)) and V4 (e(-P) with shared doublings) give the stored result on all 14 vectors, while schnorr.py's shape V1 accepts the off-curve vector; with the check, every shape gives it on all 14."
    pin_index: 3
    method: "derivation"
    result: "supports"
    limitations: "Own affine model with binary double-and-add and a binary shared-doubling loop; verify_time.c's signed windows, half_size and batch were not modelled."
  - claim: "For this key, vectors made like the stored one (d = 0, s = nonce, R on the curve) with e = 0, 1 or 2 mod 3 do not catch V4 or V5; the one with e = 0 mod 3 catches V2, V3, V6 and V6b."
    pin_index: 1
    method: "derivation"
    result: "supports"
    limitations: "One vector per residue of e mod 3, printed by the script; that no other such vector catches V4 or V5 is inferred from the shared-doubling sum leaving both curves."
  - claim: "The unchecked lift of OFF_CURVE has order 3 on another curve, n = 2 mod 3, and the stored vector has e = 2 mod 3 and (n - e) = 0 mod 3."
    pin_index: 0
    method: "derivation"
    result: "supports"
    limitations: "Printed by the script from the vectors.out row and the P-521 constants."
  - claim: "The decoder tests of schnorr.py and verify_time.c each catch a dropped square comparison: 10 of the 21 answers.py sweep points and 54 of x = 1..100 in verify_time.c are not on the curve."
    pin_index: 12
    method: "derivation"
    result: "supports"
    limitations: "Counts printed by the script; the pinned tests were not run."
finder_confidence: 0.7
prior_art: "GRV-144950 (parent) found that the off-curve vector kills a dropped square check in schnorr.py, and ran no other verifier shape. GRV-143202 found no surviving mutant that drops it. FND-228597 (in review) reports a different vectors.out gap, for x = 0, a valid point. FND-117631 (accepted) reports the same kind of gap for the node's own vector file. GRV-136879 reports that note 000002's Schnorr test flips key bits to x values off the curve in every vector row; that note is outside this finding's scope. GRV-096577 built the same order-3 construction for a node batch verifier. duplicate_check on three phrasings: duplicate false. MCP search on off-curve key vector, OFF_CURVE order 3 twist, square check dropped verifier passes vectors.out, on-curve check test vector verifier shape Shamir, vectors.py L59 n - e verifiers, invalid curve point order 3 Schnorr vector e mod 3, verify_time.c decode_negated off-curve, vector gap curve membership check P-521, and four more: no finding on this vector."
follow_ups: []
---

# verify_time.c uses e but is said to be tested on vectors.out, whose off-curve vector is for n - e verifiers

## What the text says

Note 000011's own P-521 Schnorr example comes with a vector file, vectors.out. The script that makes it comments on the vector "the key is not on the curve" says: "The vector is for verifiers that multiply the key by n - e, as ours does." Appendix E says the note's C verifier, verify_time.c, is "tested on the vectors of Chapter 7".

## The issue

This is about the P-521 Schnorr example, not SHRINCS. The two statements conflict. verify_time.c negates the key and multiplies it by e, with shared doublings, not by n - e. My model of its main check without the curve check still gets all 14 vectors right. So the vectors are presented as testing verify_time.c, but their off-curve vector cannot catch a missing curve check there. For the Python verifier it works as stated.

## Does it matter

A little. No pinned code is affected: both verifiers that use these vectors have their own decoder test that catches a missing curve check. But a verifier built like verify_time.c and checked against these vectors alone could lose its curve check unnoticed.

## What would fix it

Say in appendix E, or beside the vector, that it tests only verifiers that compute n - e times the key on its own, and that verify_time.c's curve check is tested by its decoder loop. A vector with the same key and e a multiple of 3 would catch a separate e times the key. Of the vectors I built, only one with an off-curve R caught verify_time.c's shape.

## Words I introduce

- **Unchecked lift:** the point that the lift returns for an x when its square comparison is removed; vectors.py line 57 calls it what "a lift that does not check finds".
- **Verifier shape:** the order and grouping in which a verifier evaluates sG and the key term, for example as two separate products or with shared doublings; the shapes modelled here are named V1 to V6b.
- **Shared doublings:** one double-and-add loop that adds multiples of G and of the key into the same sum, as verify_time.c's combine does ("All terms share their doublings").

## Technical details

All lines are in `anthropics/crypto-notes` at `a9d52cd5`, under `notes/000011-bitcoin-upgrade/`. Numbers below are printed by the script in "Reproduction script" (full output there). V1 to V6b name the modelled verifier shapes, listed in the table below.

### The two statements

- vectors.py L59: "The vector is for verifiers that multiply the key by n - e, as ours does." "Ours" is schnorr.py: its docstring L2 says "Test vectors for schnorr.py", and schnorr.py L134 computes `mul(-challenge, P)` as its own product, which `mul` reduces mod n (L40), so it is (n - e)P. This is shape V1.
- Appendix E L42: "`verify_time.c` is a Schnorr verifier in plain C, tested on the vectors of Chapter 7", linking to vectors.out. verify_time.c's header (L7) runs it on `../schnorr/vectors.out` as "the tests", and `test` (L396-414) asserts the stored verdict for every vector through `verdict`, which requires `plain`, `half_size` and `batch` to agree (L381-386).
- verify_time.c multiplies by e: `plain` (L231-238) decodes the negated key with `decode_negated` (L132-145, square comparison at L141) and calls `combine` with e (L170-185), where "All terms share their doublings". That is V3 for the key term, evaluated as in V4. `half_size` and `batch` (L251-289) decode R with the same `decode_negated` and sum the key and R terms together; they were not modelled.
- vectors.py L4's rule (each invalid vector fails one check only; a copy without that check accepts it) holds for schnorr.py: vectors.py L103 asserts it, and the script's V1 accepts the vector.

### Why the vector catches V1 and not verify_time.c's shape

- `OFF_CURVE` (vectors.py L60-64) is below p and `x^3 - 3x + b` is not a square mod p. Without the comparison at schnorr.py L48, L47 returns y with `y^2 = -(x^3 - 3x + b)`, so the lift T lies on `y^2 = x^3 - 3x + b'` with `b' != b`. `add` and `mul` (schnorr.py L27-42) never read b, so multiples of T are computed in that curve's group, where the script prints `3T = None` (vectors.py L58).
- The vector is built with `d = 0`, `s = k = lucky`, `R = encode(lucky G)` (vectors.py L83), and `lucky` is chosen so that `-e mod n mod 3 = 0` (L67). The script prints `n mod 3 = 2`, `e mod 3 = 2`, `(n - e) mod 3 = 0`.
- V1: `(n - e)T = O`, and `sG + O` encodes to R, so the copy without the check accepts.
- V3: `e(-T) = 2(-T) = T`, not O, and `sG + T` adds points of two curves; the result does not encode to R, so the copy without the check refuses, like a correct verifier.
- V4: the running sum adds multiples of G and of -T in the same loop, so it leaves both curves whatever e is mod 3 (inferred from the model, where V4 misses vectors with e = 0, 1 and 2 mod 3; GRV-096577 saw the same for an interleaved batch loop).

### Script results (each shape with the square check dropped; "caught" = the copy accepts the vector)

The first three columns are vectors made like the stored one (d = 0, s = nonce, R on the curve); the s = 0 columns have R = the encoding of T or -T, which is off the curve (the script prints `R on P-521: False`).

| Shape | stored (e = 2 mod 3) | e = 0 mod 3 | e = 1 mod 3 | s = 0, n - e | s = 0, -e | stored vectors that catch it |
|---|---|---|---|---|---|---|
| V1 separate sG + (n - e)P (schnorr.py L134) | caught | missed | missed | caught | missed | 1 |
| V3 separate sG + e(-P) (verify_time.c decode_negated) | missed | caught | missed | missed | caught | 0 |
| V4 shared doublings sG + e(-P) (verify_time.c combine) | missed | missed | missed | missed | caught | 0 |
| V2 separate sG - (eP) | missed | caught | missed | missed | caught | 0 |
| V5 shared doublings sG + (n - e)P | missed | missed | missed | caught | missed | 0 |
| V6 separate sG == R + eP, R decoded with the same check removed | missed | caught | missed | missed | caught | 0 |
| V6b separate sG == R + eP, R decoded with its own check | missed | caught | missed | missed | missed | 0 |

Sanity: every shape with the check gives the stored result on 14 of 14 vectors, and without it accepts the 4 valid vectors. A correct verifier refuses every constructed vector. Of the 14 keys, one is below p, has a sign field below 2 and is off the curve: the vector above.

The finding rests on V1, V3 and V4. V2, V5, V6 and V6b are context only: V5 shows that a shared-doubling verifier that does use n - e, which L59's wording seems to include, is missed too; V6 decodes R with the same check removed, as `half_size` and `batch` do, and V6b with its own check.

### What each proposed vector catches (per the script)

- Same key, e = 0 mod 3: catches V2, V3, V6 and V6b; misses V1, V4 and V5. It fails one check only.
- s = 0 for the n - e convention: catches V1 and V5.
- s = 0 for the -e convention: catches V2, V3, V4 and V6; misses V6b, whose own R check refuses the off-curve R.
- Both s = 0 vectors put an off-curve R in, so for verifiers that decode R (V6, V6b, and verify_time.c's `half_size` and `batch`) they fail two checks, against vectors.py L4's one-check rule. In the model, no vector made like the stored one with R on the curve caught V4 (one vector per residue of e mod 3); of the constructed vectors, the one that caught it has an off-curve R.
- Since n = 2 mod 3, `(n - e)T` and `-eT` differ by `nT = 2T != O`, so no single (R, s) for this key is expected to catch both a separate (n - e)P and a separate eP verifier (inferred).

### The note's own verifiers

- schnorr.py is V1, so the vector does its job there; its lift is also tested by answers.py L31-32, a 21-point sweep against the Legendre symbol (10 of the 21 points are off the curve).
- verify_time.c: dropping its square comparison (L141) is not caught by the stored vector (inferred from V3 and V4), but is caught by its decoder loop L416-420 (54 of x = 1..100 are off the curve). results/mutants-p521.txt lists 67 survivors, none in `decode_negated`.

### The strongest case against this finding

vectors.py says its vectors are for schnorr.py and that the off-curve one is for n - e verifiers, and both verifiers tested on the file have a decoder test that catches a dropped curve check, so no pinned code is affected. The answer is that appendix E L42 presents the same file as the test of verify_time.c without that limit, and verify_time.c is a shape the vector cannot test. The decoder tests lower the tier; informational is the lowest.

### Limits

- Everything is from my own stdlib model with affine formulas, binary double-and-add and a binary shared-doubling loop. verify_time.c's signed windows, split G table, `half_size` and `batch` were not modelled; their behaviour is inferred from V3 and V4.
- I did not build or run verify_time.c, schnorr.py, answers.py or vectors.py.
- The node's P-521 scheme uses another encoding and hash (66-byte keys with even Y and a SHA-512 tagged challenge, `src/crypto/p521.h` L15-19 of the node pin at `d8b78453`), so these vectors do not apply to it; its verifier was not examined here.
- Scope: note 000011's vectors.out only. 07-rules.md L31 also points to a second Schnorr example, in note 000002 ("Note 000002 has another, with SHAKE256"). That note is not among this task's pins and was not examined here; verify_time.c's tests read vectors.out (L7), which appendix E L42 links. GRV-136879 reports that note 000002's test.c flips bits of R and of the key to an x off the curve in all 36 of its vector rows.

### Relation to earlier records

GRV-144950 ran a dropped square check in schnorr.py only (killed by this vector). GRV-143202 found no surviving mutant that drops it. FND-228597 reports a different gap in the same file and harness: x = 0, a valid point that a verifier must accept. FND-117631 (accepted, informational) reports off-curve key rows in the node's vector file that fail even when the square comparison is skipped: the same kind of gap in another repository.

## Subagent verification

A Claude Code subagent re-ran the script with `python3 -I` on vectors.out exported from the pin (blob `51e24cfb`, checked with git hash-object), read every cited line at the pin with git show, checked the blob ids of the cited files against the pin record, and searched for earlier records (MCP get on FND-228597, GRV-144950, GRV-143202, FND-117631, FND-167651, FND-086247, GRV-096577 and others; duplicate_check with three phrasings). After an independent review, a second Claude Code subagent re-read vectors.py L2-4 and L57-67, appendix E L42, schnorr.py L40 and L134, and verify_time.c L7, L132-145, L170-185, L231-238, L251-289 and L381-420 at the pin, added V6b and the e = 1 mod 3 vector to the script, re-ran it, and compared the stored-vector results with the reviewer's own independent model, which agree for all six of its shapes (its sixth is V6b). A third Claude Code subagent re-ran the script (identical output), re-read 07-rules.md L31 and verify_time.c L1-9 and L220-238 at the pin, read GRV-136879 with MCP get, and added the scope line under Limits. A fourth Claude Code subagent re-ran the script (identical output), re-read the cited lines at the pin and the node's `src/crypto/p521.h` L15-19, re-read GRV-143202, and made two descriptions exact. The operator checked the key line citations against the pin.

## Reproduction script

Usage: `git show a9d52cd5:notes/000011-bitcoin-upgrade/scripts/schnorr/vectors.out > vectors.out; python3 -I offcurve_variants.py vectors.out`. Python standard library only.

```python
#!/usr/bin/env python3
"""LSE-268824: which verifiers without the square check does the single off-curve vector of
crypto-notes scripts/schnorr/vectors.py (L57-65, L81-86) catch?

Own stdlib model, written for this record (not copied): the encoding of schnorr.py (x plus the parity of y in
bit 521; challenge = SHA-256 tagged "P521/challenge" over R || key || message, 256 bits), affine short-Weierstrass
formulas with a = -3 (they never use b, so an unchecked lift computes on another curve y^2 = x^3 - 3x + b').
Usage: python3 -I offcurve_variants.py <vectors.out exported from the pin>
"""
import hashlib
import re
import sys

P = 2**521 - 1
B = int("0051953eb9618e1c9a1f929a21a0b68540eea2da725b99b315f3b8b489918ef109"
        "e156193951ec7e937b1652c0bd3bb1bf073573df883d2c34f1ef451fd46b503f00", 16)
N = int("01ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
        "fa51868783bf2f966b7fcc0148f709a5d03bb5c9b8899c47aebb6fb71e91386409", 16)
G = (int("00c6858e06b70404e9cd9e3ecb662395b4429c648139053fb521f828af606b4d3d"
         "baa14b5e77efe75928fe1dc127a2ffa8de3348b3c1856a429bf97e7e31c2e5bd66", 16),
     int("011839296a789a3bc0045c8a5fb42c7d1bd998f54449579b446817afbd17273e66"
         "2c97ee72995ef42640c550b9013fad0761353c7086a272c24088be94769fd16650", 16))


class Mixed(Exception):
    """Two points with one x that are neither equal nor opposite: only happens across two curves."""


def add(a, b):
    if a is None:
        return b
    if b is None:
        return a
    if a[0] == b[0]:
        if (a[1] + b[1]) % P == 0:
            return None
        if a[1] != b[1]:
            raise Mixed
        lam = (3 * a[0] * a[0] - 3) * pow(2 * a[1], -1, P) % P
    else:
        lam = (b[1] - a[1]) * pow(b[0] - a[0], -1, P) % P
    x3 = (lam * lam - a[0] - b[0]) % P
    return (x3, (lam * (a[0] - x3) - a[1]) % P)


def neg(a):
    return None if a is None else (a[0], (-a[1]) % P)


def mul(k, pt):  # plain double-and-add on k as given, no reduction
    acc = None
    for i in range(k.bit_length() - 1, -1, -1):
        acc = add(acc, acc)
        if (k >> i) & 1:
            acc = add(acc, pt)
    return acc


def joint(a, A, b, Bp):  # a*A + b*Bp with shared doublings (Straus / Shamir), A + Bp precomputed
    both = add(A, Bp)
    acc = None
    for i in range(max(a.bit_length(), b.bit_length()) - 1, -1, -1):
        acc = add(acc, acc)
        ai, bi = (a >> i) & 1, (b >> i) & 1
        if ai and bi:
            acc = add(acc, both)
        elif ai:
            acc = add(acc, A)
        elif bi:
            acc = add(acc, Bp)
    return acc


def encode(pt):
    return ((pt[1] % 2) * 2**521 + pt[0]).to_bytes(66, "big")


def decode(data, square_check):
    if len(data) != 66:
        return None
    top, x = divmod(int.from_bytes(data, "big"), 2**521)
    if top >= 2 or x >= P:
        return None
    c = (x**3 - 3 * x + B) % P
    y = pow(c, (P + 1) // 4, P)
    if square_check and y * y % P != c:
        return None
    return (x, y if y % 2 == top else P - y)


def tagged(tag, data):
    t = hashlib.sha256(tag.encode()).digest()
    return hashlib.sha256(t + t + data).digest()


def challenge(R, key, msg):
    return int.from_bytes(tagged("P521/challenge", R + key + msg), "big")


# Verifier shapes. Each gets the decoded key Q (or None), R's bytes, s, e and the decode in use.
SHAPES = {
    "V1 sep  s*G + (n-e)*Q   (schnorr.py L134 shape)": lambda Q, R, s, e, d: add(mul(s, G), mul(N - e, Q)),
    "V2 sep  s*G - (e*Q)     (negate after)": lambda Q, R, s, e, d: add(mul(s, G), neg(mul(e, Q))),
    "V3 sep  s*G + e*(-Q)    (decode negated)": lambda Q, R, s, e, d: add(mul(s, G), mul(e, neg(Q))),
    "V4 joint s*G + e*(-Q)   (shared doublings)": lambda Q, R, s, e, d: joint(s, G, e, neg(Q)),
    "V5 joint s*G + (n-e)*Q  (shared doublings)": lambda Q, R, s, e, d: joint(s, G, N - e, Q),
    "V6 sep  s*G == R + e*Q  (R decoded, same check dropped)": "rearranged",
    "V6b sep s*G == R + e*Q  (R decoded with its own check)": "rearranged, R checked",
}


def run(shape, key, msg, sig, square_check):
    if len(sig) != 132:
        return False
    Q = decode(key, square_check)
    s = int.from_bytes(sig[66:], "big")
    if Q is None or s >= N:
        return False
    R, e = sig[:66], challenge(sig[:66], key, msg)
    try:
        if isinstance(SHAPES[shape], str):
            r_check = True if SHAPES[shape] == "rearranged, R checked" else square_check
            Rp = decode(R, r_check)
            return Rp is not None and mul(s, G) == add(Rp, mul(e, Q))
        out = SHAPES[shape](Q, R, s, e, decode)
        return out is not None and encode(out) == R
    except (Mixed, ValueError):
        return False


text = open(sys.argv[1]).read()
vectors = [(t, {k: bytes.fromhex(v) for k, v in map(str.split, body.splitlines())})
           for t, body in re.findall(r"^((?:Valid|Invalid).*)\n((?:  \w+ +[0-9a-f]+\n)+)", text, re.M)]
print(f"vectors in vectors.out: {len(vectors)}")

print("\nSanity: each shape WITH the square check gives the stored result on all vectors; without it, on the valid ones:")
for shape in SHAPES:
    ok = sum(run(shape, v["key"], v["message"], v["signature"], True) == t.startswith("Valid") for t, v in vectors)
    okv = sum(run(shape, v["key"], v["message"], v["signature"], False) for t, v in vectors if t.startswith("Valid"))
    print(f"  {shape}: checked {ok}/{len(vectors)}, unchecked accepts {okv}/4 valid")

print("\nKeys of the 14 vectors whose x is below p, has top < 2, and is not on P-521 (x^3 - 3x + b not a square):")
off = []
for t, v in vectors:
    k = v["key"]
    if len(k) == 66:
        top, x = divmod(int.from_bytes(k, "big"), 2**521)
        if top < 2 and x < P and pow((x**3 - 3 * x + B) % P, (P - 1) // 2, P) != 1:
            off.append(t)
print(f"  {len(off)}: {off}")

title, v = next((t, v) for t, v in vectors if t == "Invalid: the key is not on the curve")
key, msg, sig = v["key"], v["message"], v["signature"]
x = int.from_bytes(key, "big")
T = decode(key, False)
b2 = (T[1] ** 2 - x**3 + 3 * x) % P
print(f"\nOFF_CURVE: x < p {x < P}; on P-521 {decode(key, True) is not None}; unchecked lift T lies on y^2 = x^3 - 3x + b' "
      f"with b' != b: {b2 != B}; 2T = {'O' if add(T, T) is None else 'finite'}; 3T = {add(add(T, T), T)}")
print(f"  (7x^4 - 18x^2 + 4bx + 3) mod p = {(7 * x**4 - 18 * x**2 + 4 * B * x + 3) % P}")
e = challenge(sig[:66], key, msg)
s = int.from_bytes(sig[66:], "big")
print(f"  n mod 3 = {N % 3}; stored vector: e mod 3 = {e % 3}, (n - e) mod 3 = {(N - e) % 3}, s = k with s*G encoding to R: "
      f"{encode(mul(s, G)) == sig[:66]}")
for k in range(4):
    print(f"  {k}*T is {'O' if mul(k, T) is None else ('T' if mul(k, T) == T else ('-T' if mul(k, T) == neg(T) else 'other'))}", end=";")
print()

print("\nStored vector, verifiers WITHOUT the square check (True = the faulty verifier accepts = the vector catches it):")
for shape in SHAPES:
    print(f"  {shape}: {run(shape, key, msg, sig, False)}")
print(f"  correct verifier (with the check) accepts: {any(run(sh, key, msg, sig, True) for sh in SHAPES)}")

# More vectors, same key and message, made like vectors.py L83 (d = 0, s = nonce, R = nonce*G on the curve),
# one for each other residue of e mod 3.
for r in (0, 1):
    j = next(j for j in range(s + 1, s + 200) if challenge(encode(mul(j, G)), key, msg) % 3 == r)
    sig2 = encode(mul(j, G)) + j.to_bytes(66, "big")
    print(f"\nVector like the stored one, nonce s+{j - s} chosen so e = {r} mod 3 "
          f"(e mod 3 = {challenge(sig2[:66], key, msg) % 3}; correct verifier accepts: "
          f"{any(run(sh, key, msg, sig2, True) for sh in SHAPES)}):")
    for shape in SHAPES:
        print(f"  {shape}: {run(shape, key, msg, sig2, False)}")

# s = 0 vectors: R is an encoding of +-T itself, so no multiple of G enters the sum.
print("\ns = 0 vectors (R = encode(+-T), message varied until the challenge fits):")
for name, want in [("for the (n - e) convention", lambda e_: mul((N - e_) % 3, T)),
                   ("for the -e convention", lambda e_: neg(mul(e_ % 3, T)))]:
    found = None
    for ctr in range(1000):
        m = ctr.to_bytes(32, "big")
        for R in (encode(T), encode(neg(T))):
            e_ = challenge(R, key, m)
            pt = want(e_)
            if pt is not None and encode(pt) == R:
                found = (m, R + bytes(66))
                break
        if found:
            break
    print(f"  {name} (message counter {ctr}; R on P-521: {decode(found[1][:66], True) is not None}):")
    for shape in SHAPES:
        print(f"    {shape}: {run(shape, key, found[0], found[1], False)}")
    print(f"    correct verifier accepts: {any(run(sh, key, found[0], found[1], True) for sh in SHAPES)}")

print("\nDecoder-level tests that kill a lift without the square check:")
xs = [P // 21 * i for i in range(21)]
print(f"  answers.py L31-32 sweep: {sum(pow((t**3 - 3 * t + B) % P, (P - 1) // 2, P) != 1 for t in xs)} of 21 points are not on the curve")
print(f"  verify_time.c L416-419 sweep x = 1..100: {sum(pow((t**3 - 3 * t + B) % P, (P - 1) // 2, P) != 1 for t in range(1, 101))} "
      f"of 100 are not on the curve")

print("\nAll 14 stored vectors against each shape WITHOUT the square check (vectors whose result changes = vectors that catch it):")
for shape in SHAPES:
    caught = [t for t, v in vectors if run(shape, v["key"], v["message"], v["signature"], False) != t.startswith("Valid")]
    print(f"  {shape}: {len(caught)} {caught}")
```

Output:

```
vectors in vectors.out: 14

Sanity: each shape WITH the square check gives the stored result on all vectors; without it, on the valid ones:
  V1 sep  s*G + (n-e)*Q   (schnorr.py L134 shape): checked 14/14, unchecked accepts 4/4 valid
  V2 sep  s*G - (e*Q)     (negate after): checked 14/14, unchecked accepts 4/4 valid
  V3 sep  s*G + e*(-Q)    (decode negated): checked 14/14, unchecked accepts 4/4 valid
  V4 joint s*G + e*(-Q)   (shared doublings): checked 14/14, unchecked accepts 4/4 valid
  V5 joint s*G + (n-e)*Q  (shared doublings): checked 14/14, unchecked accepts 4/4 valid
  V6 sep  s*G == R + e*Q  (R decoded, same check dropped): checked 14/14, unchecked accepts 4/4 valid
  V6b sep s*G == R + e*Q  (R decoded with its own check): checked 14/14, unchecked accepts 4/4 valid

Keys of the 14 vectors whose x is below p, has top < 2, and is not on P-521 (x^3 - 3x + b not a square):
  1: ['Invalid: the key is not on the curve']

OFF_CURVE: x < p True; on P-521 False; unchecked lift T lies on y^2 = x^3 - 3x + b' with b' != b: True; 2T = finite; 3T = None
  (7x^4 - 18x^2 + 4bx + 3) mod p = 0
  n mod 3 = 2; stored vector: e mod 3 = 2, (n - e) mod 3 = 0, s = k with s*G encoding to R: True
  0*T is O;  1*T is T;  2*T is -T;  3*T is O;

Stored vector, verifiers WITHOUT the square check (True = the faulty verifier accepts = the vector catches it):
  V1 sep  s*G + (n-e)*Q   (schnorr.py L134 shape): True
  V2 sep  s*G - (e*Q)     (negate after): False
  V3 sep  s*G + e*(-Q)    (decode negated): False
  V4 joint s*G + e*(-Q)   (shared doublings): False
  V5 joint s*G + (n-e)*Q  (shared doublings): False
  V6 sep  s*G == R + e*Q  (R decoded, same check dropped): False
  V6b sep s*G == R + e*Q  (R decoded with its own check): False
  correct verifier (with the check) accepts: False

Vector like the stored one, nonce s+5 chosen so e = 0 mod 3 (e mod 3 = 0; correct verifier accepts: False):
  V1 sep  s*G + (n-e)*Q   (schnorr.py L134 shape): False
  V2 sep  s*G - (e*Q)     (negate after): True
  V3 sep  s*G + e*(-Q)    (decode negated): True
  V4 joint s*G + e*(-Q)   (shared doublings): False
  V5 joint s*G + (n-e)*Q  (shared doublings): False
  V6 sep  s*G == R + e*Q  (R decoded, same check dropped): True
  V6b sep s*G == R + e*Q  (R decoded with its own check): True

Vector like the stored one, nonce s+3 chosen so e = 1 mod 3 (e mod 3 = 1; correct verifier accepts: False):
  V1 sep  s*G + (n-e)*Q   (schnorr.py L134 shape): False
  V2 sep  s*G - (e*Q)     (negate after): False
  V3 sep  s*G + e*(-Q)    (decode negated): False
  V4 joint s*G + e*(-Q)   (shared doublings): False
  V5 joint s*G + (n-e)*Q  (shared doublings): False
  V6 sep  s*G == R + e*Q  (R decoded, same check dropped): False
  V6b sep s*G == R + e*Q  (R decoded with its own check): False

s = 0 vectors (R = encode(+-T), message varied until the challenge fits):
  for the (n - e) convention (message counter 0; R on P-521: False):
    V1 sep  s*G + (n-e)*Q   (schnorr.py L134 shape): True
    V2 sep  s*G - (e*Q)     (negate after): False
    V3 sep  s*G + e*(-Q)    (decode negated): False
    V4 joint s*G + e*(-Q)   (shared doublings): False
    V5 joint s*G + (n-e)*Q  (shared doublings): True
    V6 sep  s*G == R + e*Q  (R decoded, same check dropped): False
    V6b sep s*G == R + e*Q  (R decoded with its own check): False
    correct verifier accepts: False
  for the -e convention (message counter 1; R on P-521: False):
    V1 sep  s*G + (n-e)*Q   (schnorr.py L134 shape): False
    V2 sep  s*G - (e*Q)     (negate after): True
    V3 sep  s*G + e*(-Q)    (decode negated): True
    V4 joint s*G + e*(-Q)   (shared doublings): True
    V5 joint s*G + (n-e)*Q  (shared doublings): False
    V6 sep  s*G == R + e*Q  (R decoded, same check dropped): True
    V6b sep s*G == R + e*Q  (R decoded with its own check): False
    correct verifier accepts: False

Decoder-level tests that kill a lift without the square check:
  answers.py L31-32 sweep: 10 of 21 points are not on the curve
  verify_time.c L416-419 sweep x = 1..100: 54 of 100 are not on the curve

All 14 stored vectors against each shape WITHOUT the square check (vectors whose result changes = vectors that catch it):
  V1 sep  s*G + (n-e)*Q   (schnorr.py L134 shape): 1 ['Invalid: the key is not on the curve']
  V2 sep  s*G - (e*Q)     (negate after): 0 []
  V3 sep  s*G + e*(-Q)    (decode negated): 0 []
  V4 joint s*G + e*(-Q)   (shared doublings): 0 []
  V5 joint s*G + (n-e)*Q  (shared doublings): 0 []
  V6 sep  s*G == R + e*Q  (R decoded, same check dropped): 0 []
  V6b sep s*G == R + e*Q  (R decoded with its own check): 0 []
```
