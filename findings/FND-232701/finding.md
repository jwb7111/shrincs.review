---
id: "FND-232701"
type: "finding"
title: "mutants.toml hashes only the -O1 binary for same, so same mutants never reach the sanitizer stage"
summary: "At crypto-notes a9d52cd5, five mutant sets of note 000011 hash only the -O1 binary in same, though the mutate README says it must cover every build a stage tests, like a sanitized one. Of 816 mutants recorded as same, at least 49 are in code both builds compile; none ran there."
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
task: "TASK-965825"
lease: "LSE-268850"
pins:
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/mutants.toml"
    blob: "6a30fcb52661915586f82fdadd25a1a2f26cd3cf"
    lines: "5-7"
    symbol: "[verify]: build writes verify (-O1) and checked (-O1, ASan and UBSan); same hashes verify only (L6); stage sanitized runs ./checked (L7)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/mutants.toml#L5-L7"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/mutants.toml"
    blob: "6a30fcb52661915586f82fdadd25a1a2f26cd3cf"
    lines: "81-85"
    symbol: "[faest]: build writes test (-O1); same hashes test (L82); test.sanitize builds and runs sanitized (-O2, ASan and UBSan, L85)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/mutants.toml#L81-L85"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/mutants.toml"
    blob: "6a30fcb52661915586f82fdadd25a1a2f26cd3cf"
    lines: "114-117"
    symbol: "[faest-portable]: same hashes test (L115); test.sanitize builds and runs sanitized (L117)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/mutants.toml#L114-L117"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/mutants.toml"
    blob: "6a30fcb52661915586f82fdadd25a1a2f26cd3cf"
    lines: "123-127"
    symbol: "[hashsig]: same hashes hashsig (L124); test.sanitize builds and runs sanitized (L127)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/mutants.toml#L123-L127"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/mutants.toml"
    blob: "6a30fcb52661915586f82fdadd25a1a2f26cd3cf"
    lines: "134-137"
    symbol: "[p521]: same hashes verify_time (L135); test.sanitize builds and runs sanitized (L137)"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/mutants.toml#L134-L137"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/results/mutants-verify.txt"
    blob: "20c03d454918004e753d976331ecc951800c6526"
    lines: "7-8"
    symbol: "verify.c: 546 mutants, 12 same, 8 killed first by the sanitized stage"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/results/mutants-verify.txt#L7-L8"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/results/mutants-faest.txt"
    blob: "e838a3597f854d27933c534cbdc6ffaca056d09d"
    lines: "8-11"
    symbol: "faest: 517 + 11 + 26 same; 19 + 47 + 38 killed first by sanitize"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/results/mutants-faest.txt#L8-L11"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/results/mutants-faest-portable.txt"
    blob: "456c5cbd5faa042617f3b1f3abccc9ff94519516"
    lines: "8-9"
    symbol: "faest-portable: 203 same; 23 killed first by sanitize"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/results/mutants-faest-portable.txt#L8-L9"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/results/mutants-hashsig.txt"
    blob: "f37782caa4687624914e8670cd1f8851fd084e9e"
    lines: "8-9"
    symbol: "hashsig.cpp: 33 same; 19 killed first by sanitize"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/results/mutants-hashsig.txt#L8-L9"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/results/mutants-p521.txt"
    blob: "b0ae90a9e9509d1f001a944d5e08c8c85afe314a"
    lines: "7-8"
    symbol: "verify_time.c: 14 same; 9 killed first by sanitize"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/results/mutants-p521.txt#L7-L8"
  - pin: "PIN-R4-anthropic-000011"
    path: "notes/000011-bitcoin-upgrade/scripts/README.md"
    blob: "927125fa226b538ae75825f2f5107ac3145e13fb"
    lines: "38"
    symbol: "the mutants level makes small changes with mutate.py, linked to tools/mutate/README.md; mutants.toml names the programs and their tests"
    permalink: "https://github.com/anthropics/crypto-notes/blob/a9d52cd52f439085d5bcb306a8c318cd258878e9/notes/000011-bitcoin-upgrade/scripts/README.md#L38"
links:
  - type: "about"
    target: "SPC-anthropic-000011-vectors-lean"
  - type: "about"
    target: "SPC-anthropic-000011-faest-naest"
  - type: "cites"
    target: "GRV-137524"
    note: "Parent record: found no surviving mutant at verify.c L112 or hashsig.cpp low() and named no same mutant. Its first follow-up, which this task answers, set the verify and hashsig same commands against README L46 and asked whether their same mutants differ in the sanitized build; this record covers all five sets and counts them."
  - type: "cites"
    target: "GRV-131970"
    note: "Describes the two verify.c builds of mutants.toml L5 and the sanitized run; does not note that same compares only the plain build."
  - type: "cites"
    target: "GRV-119665"
    note: "Lists each set's test stages, the sanitized ones included; does not look at the same key."
  - type: "cites"
    target: "FND-187273"
    note: "Related, not a duplicate: a sanitizer gap in scripts/sanitize.sh (the ACVP build of hashsig.cpp), not in the mutation run."
  - type: "cites"
    target: "FND-206014"
    note: "In-review finding that cites a tools/ guide the same way."
finding_type: "discrepancy"
claim: "In anthropics/crypto-notes at a9d52cd5 (PIN-R4-anthropic-000011), note 000011's mutants.toml gives five sets a same command that hashes only the plain -O1 binary: verify (L6), faest (L82), faest-portable (L115), hashsig (L124) and p521 (L135). Each of these sets also has a test stage that runs a binary built with -fsanitize=address,undefined: checked, built by verify's build at L5 and run by its sanitized stage at L7, or sanitized, built and run by test.sanitize at L85, L117, L127 and L137. The mutation tool's README (tools/mutate/README.md L46, blob ed79fc90, outside the pin's paths; linked from the pinned scripts/README.md L38) says that a mutant that is the same is not tested, so the same command has to cover every build that a stage tests, such as one with sanitizers. mutate.py (blob 730af638, outside the pin's paths) returns same at L209-210, before the stage loop at L211, so such a mutant runs no stage. The committed records count 816 same mutants in these five sets (12 + 554 + 203 + 33 + 14), and none of them ran a stage. In each set the two builds pass the same -D and -m flags (verify's checked adds -DSLACK=0, whose default at verify.c L137 is in an item the set's skip pattern leaves out), so every line that can hold a mutant is compiled by both builds or by neither. 49 of the 816 (verify.c 12, relations.h 11, voleith.h 26) are in files whose every such line both builds compile, so the sanitized builds compile them, yet no sanitized binary was run on them (verify builds checked in its build step; the other four sets build theirs only in test.sanitize, which a same mutant never reaches). The other 767 are in primitives.h, hashsig.cpp and verify_time.c, which also hold lines neither build compiles, and the records do not say which mutants lie on those lines. Meanwhile 163 other mutants of the same sets passed every earlier stage and were killed first by the sanitizer stage."
targets: ["SPC-anthropic-000011-vectors-lean", "SPC-anthropic-000011-faest-naest"]
claimed_severity: "informational"
severity_argument: "Informational row of policy/severity.yaml: a test-coverage and configuration defect in a pinned analysis note. The mutation run's configuration breaks a rule its own tool states, so the stored same counts overstate what was compared; no surviving mutant is shown to hide among the 816, and no signer, verifier or consensus behaviour changes."
assumptions:
  - "The stored records were made with the pinned mutants.toml: mutate.py check refuses a record made from other files or settings (L367-368), and tools/mutate/README.md L8 calls that check part of the stage records."
  - "tools/mutate/README.md and tools/mutate/mutate.py at the same commit describe and implement the run that check.sh mutants performs (check.sh L73 calls the mutate wrapper of tools/check/lib.sh L94-98, which runs mutate.py run and record)."
evidence: "Read at a9d52cd52f439085d5bcb306a8c318cd258878e9 with git show: notes/000011-bitcoin-upgrade/mutants.toml L1-8, L78-137 (blob 6a30fcb5); results/mutants-verify.txt, -faest.txt, -faest-portable.txt, -hashsig.txt, -p521.txt (blobs 20c03d45, e838a359, 456c5cbd, f37782ca, b0ae90a9); scripts/README.md L38 (927125fa); check.sh L8, L72-76; and, outside the pin's paths, tools/mutate/README.md L19-31 and L44-59 (ed79fc90), tools/mutate/mutate.py L1-24, L155-225, L336-370 (730af638), tools/mutate/sites.py L84-91 (b2e666df), tools/mutate/selftest/mutants.toml L1-6 (d9e4dec3), tools/check/lib.sh L22, L94-98 and L113 (3a2dff61); scripts/vectors/verify.c L79-100 and L136-138 (2cefe2ba); the #ifdef and #ifndef blocks of scripts/faest/primitives.h (5fb313f2), relations.h (0d822a69), voleith.h (7601d66d), scripts/frontier/hashsig.cpp (ab01b4d5) and scripts/validation/verify_time.c (6c7fe76c); and, in note 000016 (outside the pin's paths), mutants.toml L89-90 (0da42b75). The scripts below check every blob id and prints the counts. Nothing was built or run."
evidence_receipts:
  - claim: "In each of the five sets, same hashes only the plain binary, and a test stage runs a binary built with -fsanitize."
    pin_index: 0
    method: "source"
    result: "supports"
    limitations: "Read at mutants.toml L5-7, L81-85, L114-117, L123-127 and L134-137; the script below parses the file and prints the hashed files, the written binaries and the commands that pass -fsanitize. Not run."
  - claim: "The committed records count 816 same mutants in the five sets and 163 mutants killed first by the sanitizer stage."
    pin_index: 5
    method: "derivation"
    result: "supports"
    limitations: "Counts read from the committed records by a script below. The records name only timeout and survived mutants (mutate.py L352), so which mutants are same is not in the pin. 49 of the 816 are in files whose every mutable line both builds compile; where the other 767 lie is not recorded."
  - claim: "The tool's README requires the same command to cover every build that a stage tests, such as one with sanitizers, and mutate.py returns same before any stage runs."
    pin_index: 10
    method: "derivation"
    result: "supports"
    limitations: "tools/mutate/README.md L46 (blob ed79fc90) and tools/mutate/mutate.py L209-211 (blob 730af638) are at the pinned commit but outside the pin's listed paths; they are reached from the pinned scripts/README.md L38, which links the README, and are cited by blob, not pinned."
finder_confidence: 0.9
prior_art: "GRV-137524 (the parent) named none of the same mutants of verify.c and hashsig.cpp (it says only that a narrowing at verify.c L96 fits the one type mutant recorded as same); its pin entry for mutants.toml L1-13 notes that verify's same hashes only the -O1 binary, and its first follow-up (the question of this task) sets the verify and hashsig same commands against README L46 and the sanitized stages and asks whether their 12 and 33 same mutants differ there, without answering it or naming the faest, faest-portable and p521 sets. GRV-131970, GRV-119648 and GRV-131689 describe the two verify.c builds and the sanitizer settings; GRV-119665 lists the test stages of every set. None of these four notes that same compares only the plain build. FND-187273 (in review) reports a different sanitizer gap, in scripts/sanitize.sh. duplicate_check with three phrasings returned duplicate false (nearest: the parent lead, 0.286), and seven MCP searches found no finding on the same key."
follow_ups: []
---

# mutants.toml hashes only the -O1 binary for same, so 816 same mutants never reach the sanitizer stage

## What the text says

The note checks its C and C++ programs by mutation: a tool makes many small changes, one at a time, and runs the note's tests on each. A change that gives exactly the same program is not tested and is recorded as the same. The tool's guide says that the command deciding this has to cover every build that a test stage uses, such as one with sanitizers.

## The issue

Five sets break that rule. For each, the command hashes only the plain, lightly optimised program, but a later test stage runs a second build with the address and undefined-behaviour sanitizers. A change that leaves the plain program unchanged is recorded as the same; no sanitized binary runs on it. The stored records count 816 such changes. At least 49 of them are in code that both builds compile.

## Does it matter

A little. The sanitized stages do work: they catch 163 other changes that pass every earlier test. A change could leave the plain program unchanged and still alter the sanitized one, for example by shrinking a local array. The same counts therefore cover less than the tool's own rule asks for. No missed fault is shown.

## What would fix it

For the first set, which already builds both programs, make the command hash both binaries. For the other four, move the sanitized build from its test stage into the build step and hash that binary as well, as the tool's own selftest and another note already do. Then re-run the five sets and record them again.

## Words I introduce

- **Same mutant:** a change whose built program, as hashed by the set's same command, matches the unchanged program's; the tool records it and runs no test stage on it.
- **Sanitizer stage:** the test stage of a set that runs a binary built with address and undefined-behaviour sanitizers (verify's sanitized; test.sanitize of the other four sets).

## Technical details

Line numbers are for `anthropics/crypto-notes` at `a9d52cd52f439085d5bcb306a8c318cd258878e9`. Paths are under `notes/000011-bitcoin-upgrade/` unless they start with `tools/`. `tools/mutate/README.md` (blob `ed79fc90`) and `tools/mutate/mutate.py` (blob `730af638`) are not listed paths of the pin, so they are named here by blob and not pinned; the pinned `scripts/README.md` L38 says the mutants level makes its changes with `mutate.py` and links that README.

### The rule

`tools/mutate/README.md` L26 defines the outcome: same "gives the same program". L46 defines the key: `same` is "a command whose output identifies the built program, such as `sha256sum` of the binary. A mutant that is the same is not tested, so the command has to cover every build that a stage tests, such as one with sanitizers". The tool's own selftest meets it: `tools/mutate/selftest/mutants.toml` L4-5 build one binary, with `-fsanitize=address`, and hash that binary. So does another note at the same commit: `notes/000016-fast-hash-to-group-p384-p521/mutants.toml` (blob `0da42b75`, not a pinned path) builds a UBSan binary, `bounds`, at L89 and hashes it with the other three builds at L90.

### What the tool does

`mutate.py` L192-193 run the `same` command. In `judge`, after the build, L209-210 return `same` when its output equals the unchanged program's, and only then does L211 start the loop over the test stages. So a same mutant runs no stage. `report` (L352) names only timeout and survived mutants; same mutants are counted, not named. The note runs this through `check.sh` L73, whose `mutate` wrapper (`tools/check/lib.sh` L94-98) calls `mutate.py run` and then `record` or `report`, with no other comparison.

### The five sets

| Set | `same` (mutants.toml) | sanitized binary | stage that runs it | same | killed first there |
|---|---|---|---|---|---|
| verify | L6, `verify` | `checked`, built by `build` (L5, -O1) | `sanitized` (L7) | 12 | 8 |
| faest | L82, `test` | `sanitized`, built in the stage (L85, -O2) | `test.sanitize` | 554 | 104 |
| faest-portable | L115, `test` | `sanitized` (L117, -O2) | `test.sanitize` | 203 | 23 |
| hashsig | L124, `hashsig` | `sanitized` (L127, -O2) | `test.sanitize` | 33 | 19 |
| p521 | L135, `verify_time` | `sanitized` (L137, -O2) | `test.sanitize` | 14 | 9 |

Counts are from the committed records (verify L8; faest L9-11 as 517 + 11 + 26 and 19 + 47 + 38; faest-portable L9; hashsig L9; p521 L8), printed by the script below: 816 same in all, 163 killed first by the sanitizer stage. In every one of the five sets the sanitizer stage is the last stage, so each of those 163 passed all earlier stages (mutants.toml L7, L83-85, L116-117, L125-127, L136-137).

### Why the plain hash is not enough

Two identical plain binaries behave the same on every input, so a same mutant can differ from the original only where the source has undefined or unspecified behaviour, or not at all (inferred). The sanitized builds exist to catch exactly the first kind. One concrete class: the number mutator lowers a C array size by one and does nothing else to it (`tools/mutate/sites.py` L88 and L91, blob `b2e666df`). In `scripts/vectors/verify.c` L80, `d[35]` becomes `d[34]`, and L97 writes `d[34]` in each of the five passes of the L95 loop, which every stateless signature of 5,777 bytes reaches (L81). In the plain -O1 build the smaller array may keep the same stack layout and so the same code (inferred; not built). In `checked`, AddressSanitizer would place its redzone after the 34th byte and stop at L97 (inferred). The four -O2 sets add a second difference: their sanitized binaries are built at -O2, and the hashed one at -O1.

### What is not shown

The records do not name the same mutants (mutate.py L352), and their outcomes are kept outside the repository by default: under the user's cache (`mutate.py` L10), or, when `check.sh` runs the sets and `MUTANTS` names no folder, in a temporary folder (`tools/check/lib.sh` L22 and L95) that it deletes unless the check fails (L113). So this record does not show that any of the 816 would differ, or be killed, in the sanitized build. Nor are all 816 at risk; see the next section.

### Which same mutants the sanitized builds compile

In each set the plain build and the sanitized build pass the same `-D` and `-m` flags, so the `#ifdef` and `#ifndef` blocks of the mutated files select the same lines in both. The one exception is verify's `checked`, which adds `-DSLACK=0` and `-include checked.h`: `verify.c` L137, `#define SLACK 8192`, is then compiled only in the plain build, but it is in the item `SLACK`, which the set's skip pattern (mutants.toml L4) leaves out. `checked.h` changes how two OpenSSL calls compile, not which lines do. No mutated line is therefore compiled by one build and not the other, and a mutant on a line that neither build compiles is the same in the sanitized build too.

The script below prints these lines. Of the 816, 49 (verify.c 12, relations.h 11, voleith.h 26) are in files whose every line that can hold a mutant is compiled by both builds, so the sanitized builds compile them, yet no sanitized binary was run on them: verify's `checked` is built in the build step (L5) and its 12 were compiled into it, while the other four sets build their sanitized binary only inside `test.sanitize`, which a same mutant never reaches. The other 767 (primitives.h 517 in faest and 203 in faest-portable, hashsig.cpp 33, verify_time.c 14) are in files that also hold lines neither build compiles: primitives.h L89-181 and L222-225 in faest and L22-87 and L217-220 in faest-portable (the `#ifndef PORTABLE` blocks at L21-182 and L216-226), hashsig.cpp L38-41, L256, L340 and L391, and verify_time.c L22, L493-521 and L554-586. The records do not say which of the 767 lie on those lines, so the number at risk is between 49 and 816. If all 720 same mutants of primitives.h lie on its compiled-out branch (inferred: a crude count of literals and operators, not the tool's rules, puts about 471 and 181 of its 1079 mutants on that branch in the two sets), the number is 96 (inferred).

```python
"""Standard library only; reads blobs with `git show` and runs nothing else. Argument: a git dir holding
anthropics/crypto-notes a9d52cd5. For each set of note 000011's mutants.toml with a `same` key, it compares the
preprocessor-relevant flags (-D, -include, -m) of the plain build (the one `same` hashes) and of the sanitized
build, evaluates the #ifdef/#ifndef/#else/#endif blocks of each mutated file under each build, and prints which
lines are compiled by both builds, by neither, or by only one. It then joins that with the committed per-file `same`
counts. Mutation sites are not regenerated; the last part is a crude token-count proxy, marked as such."""
import re, subprocess, sys, tomllib
GIT, REV, NOTE = sys.argv[1], "a9d52cd52f439085d5bcb306a8c318cd258878e9", "notes/000011-bitcoin-upgrade/"
show = lambda p: subprocess.run(["git", "-C", GIT, "show", f"{REV}:{p}"], capture_output=True, text=True, check=True).stdout
rev = lambda p: subprocess.run(["git", "-C", GIT, "rev-parse", f"{REV}:{p}"], capture_output=True, text=True, check=True).stdout.strip()
cfg = tomllib.loads(show(NOTE + "mutants.toml"))
print("blob", rev(NOTE + "mutants.toml"), "mutants.toml")
MFLAG = {"-maes": "__AES__", "-mpclmul": "__PCLMUL__", "-mavx2": "__AVX2__", "-mbmi": "__BMI__", "-mbmi2": "__BMI2__"}
AVX = r"\$\(\[ \$\(uname -m\) = x86_64 \] && echo -mavx2 \|\| echo -D__AVX2__\)"
def compiles(cmd):
    cmd = re.sub(AVX, "-mavx2", cmd)  # x86_64; elsewhere both builds get -D__AVX2__ instead, the same in both
    return [c for c in re.split(r"&&|\|\||;", cmd) if re.search(r"\b(gcc|g\+\+)(?=\s)", c)]
def macros(c):
    # x86_64 assumed (the faest sets say they need it); the hashsig $(...) chooses -mavx2 there, -D__AVX2__ elsewhere
    d = set(re.findall(r"-D(\w+)", c)) | {MFLAG[m] for m in re.findall(r"-m[\w-]+", c) if m in MFLAG}
    d |= {"__SANITIZE_ADDRESS__"} if "-fsanitize=address" in c else set()
    return d, re.findall(r"-include (\S+)", c), re.findall(r"-O\d", c)
def lines_in(text, defined):
    out, stack = [], []  # stack of (this branch live, parent live)
    for l in text.split("\n"):
        m = re.match(r"\s*#\s*(ifdef|ifndef|else|endif|if|elif)\b\s*(\w*)", l)
        live = all(s[0] for s in stack)
        if m:
            k, name = m.groups()
            assert k not in ("if", "elif"), l
            if k in ("ifdef", "ifndef"):
                stack.append([(name in defined) == (k == "ifdef"), live])
            elif k == "else":
                stack[-1][0] = not stack[-1][0]
            else:
                stack.pop()
            out.append(None)  # a directive line
        else:
            out.append(live)
    return out
def ranges(nums):
    r = []
    for n in nums:
        if r and n == r[-1][1] + 1: r[-1][1] = n
        else: r.append([n, n])
    return ", ".join(f"L{a}" if a == b else f"L{a}-{b}" for a, b in r) or "none"
same_total = sure = 0
for name, c in cfg.items():
    if "same" not in c: continue
    hashed = c["same"].split()[1].rsplit("/", 1)[1]
    cmds = [c["build"], *c["test"].values()]
    plain = next(x for cmd in cmds for x in compiles(cmd) if re.search(rf"-o {hashed}\b", x))
    san = next(x for cmd in cmds for x in compiles(cmd) if "-fsanitize" in x)
    (dp, ip, op), (ds, is_, os_) = macros(plain), macros(san)
    print(f"\n[{name}] plain build ({hashed}): defines {sorted(dp)}, -include {ip}, {op} | sanitized build: defines "
          f"{sorted(ds)}, -include {is_}, {os_} | only in sanitized: {sorted(ds - dp)} {is_} | only in plain: {sorted(dp - ds)}")
    rec = show(NOTE + f"results/mutants-{name}.txt").split("\n")
    i = next(i for i, l in enumerate(rec) if l.startswith("file\t")); head = rec[i].split("\t")
    for l in rec[i + 1:]:
        if not l: break
        f = dict(zip(head, l.split("\t"))); path = NOTE + f["file"]; text = show(path)
        a, b = lines_in(text, dp), lines_in(text, ds)
        both = [n for n, (x, y) in enumerate(zip(a, b), 1) if x and y]
        neither = [n for n, (x, y) in enumerate(zip(a, b), 1) if x is False and y is False]
        differ = [n for n, (x, y) in enumerate(zip(a, b), 1) if x is not None and x != y]
        print(f"  {f['file']} (blob {rev(path)[:8]}): {len(text.split(chr(10)))} lines; compiled by both: {len(both)}; "
              f"by neither: {ranges(neither)}; by one build only: {ranges(differ)}"
              + "".join(f"\n      L{n} (one build only): {text.split(chr(10))[n-1].strip()} | skip pattern of the set: {c.get('skip', '')!r}"
                        for n in differ))
        same = int(f["same"]); same_total += same
        lines = text.split("\n")
        skipped = [n for n in differ if (m := re.match(r"\s*#\s*define\s+(\w+)", lines[n-1])) and re.search(c.get("skip", "^$"), f" {m[1]}: ")]
        if skipped:
            print(f"      lines compiled by one build only that hold only a macro the set's skip pattern leaves out: {ranges(skipped)}")
        if not neither and not set(differ) - set(skipped):
            sure += same
            print(f"      same {same}: every line that can hold a mutant is compiled by both builds, so all {same} are at risk")
        else:
            print(f"      same {same}: how many lie in the lines compiled by neither build cannot be read from the record "
                  f"(it names only timeout and survived mutants)")
        if neither:  # proxy only: number literals and operator tokens, comments removed, per region
            code = [re.sub(r"//.*", "", x) for x in text.split("\n")]
            tok = lambda ns: sum(len(re.findall(r"(?<![\w.])(?:0[xX][0-9a-fA-F]+|\d+)\b|<<=?|>>=?|[-+*/%&|^<>=!]=|&&|\|\||[-+*/%&|^<>]", code[n-1])) for n in ns)
            tb, tn = tok(both), tok(neither)
            print(f"      proxy (inferred, not the tool's site rules): literal and operator tokens on lines compiled by "
                  f"both {tb}, by neither {tn} ({100 * tn / (tb + tn):.0f}%); {f['mutants']} mutants x that share = "
                  f"{int(f['mutants']) * tn / (tb + tn):.0f}")
print(f"\nTOTAL same {same_total}; in files with no line compiled out of both builds (certainly at risk): {sure}; "
      f"in files with such lines (split unknown): {same_total - sure}")
```

Output at the pinned commit (`python3 -I regions.py <git dir holding a9d52cd5>`):

```
blob 6a30fcb52661915586f82fdadd25a1a2f26cd3cf mutants.toml

[verify] plain build (verify): defines [], -include [], ['-O1'] | sanitized build: defines ['SLACK', '__SANITIZE_ADDRESS__'], -include ['checked.h'], ['-O1'] | only in sanitized: ['SLACK', '__SANITIZE_ADDRESS__'] ['checked.h'] | only in plain: []
  scripts/vectors/verify.c (blob 2cefe2ba): 162 lines; compiled by both: 159; by neither: none; by one build only: L137
      L137 (one build only): #define SLACK 8192 | skip pattern of the set: ' (main|nibble|SLACK): '
      lines compiled by one build only that hold only a macro the set's skip pattern leaves out: L137
      same 12: every line that can hold a mutant is compiled by both builds, so all 12 are at risk

[faest] plain build (test): defines ['__AES__', '__AVX2__', '__BMI2__', '__BMI__', '__PCLMUL__'], -include [], ['-O1'] | sanitized build: defines ['__AES__', '__AVX2__', '__BMI2__', '__BMI__', '__PCLMUL__', '__SANITIZE_ADDRESS__'], -include [], ['-O2'] | only in sanitized: ['__SANITIZE_ADDRESS__'] [] | only in plain: []
  scripts/faest/primitives.h (blob 5fb313f2): 279 lines; compiled by both: 176; by neither: L89-181, L222-225; by one build only: none
      same 517: how many lie in the lines compiled by neither build cannot be read from the record (it names only timeout and survived mutants)
      proxy (inferred, not the tool's site rules): literal and operator tokens on lines compiled by both 463, by neither 359 (44%); 1079 mutants x that share = 471
  scripts/faest/relations.h (blob 0d822a69): 312 lines; compiled by both: 312; by neither: none; by one build only: none
      same 11: every line that can hold a mutant is compiled by both builds, so all 11 are at risk
  scripts/faest/voleith.h (blob 7601d66d): 440 lines; compiled by both: 440; by neither: none; by one build only: none
      same 26: every line that can hold a mutant is compiled by both builds, so all 26 are at risk

[faest-portable] plain build (test): defines ['PORTABLE'], -include [], ['-O1'] | sanitized build: defines ['PORTABLE', '__SANITIZE_ADDRESS__'], -include [], ['-O2'] | only in sanitized: ['__SANITIZE_ADDRESS__'] [] | only in plain: []
  scripts/faest/primitives.h (blob 5fb313f2): 279 lines; compiled by both: 203; by neither: L22-87, L217-220; by one build only: none
      same 203: how many lie in the lines compiled by neither build cannot be read from the record (it names only timeout and survived mutants)
      proxy (inferred, not the tool's site rules): literal and operator tokens on lines compiled by both 684, by neither 138 (17%); 1079 mutants x that share = 181

[hashsig] plain build (hashsig): defines ['__AVX2__'], -include [], ['-O1'] | sanitized build: defines ['__AVX2__', '__SANITIZE_ADDRESS__'], -include [], ['-O2'] | only in sanitized: ['__SANITIZE_ADDRESS__'] [] | only in plain: []
  scripts/frontier/hashsig.cpp (blob ab01b4d5): 537 lines; compiled by both: 517; by neither: L38-41, L256, L340, L391; by one build only: none
      same 33: how many lie in the lines compiled by neither build cannot be read from the record (it names only timeout and survived mutants)
      proxy (inferred, not the tool's site rules): literal and operator tokens on lines compiled by both 1485, by neither 8 (1%); 1550 mutants x that share = 8

[p521] plain build (verify_time): defines [], -include [], ['-O1'] | sanitized build: defines ['__SANITIZE_ADDRESS__'], -include [], ['-O2'] | only in sanitized: ['__SANITIZE_ADDRESS__'] [] | only in plain: []
  scripts/validation/verify_time.c (blob 6c7fe76c): 589 lines; compiled by both: 519; by neither: L22, L493-521, L554-586; by one build only: none
      same 14: how many lie in the lines compiled by neither build cannot be read from the record (it names only timeout and survived mutants)
      proxy (inferred, not the tool's site rules): literal and operator tokens on lines compiled by both 1316, by neither 137 (9%); 969 mutants x that share = 91

TOTAL same 816; in files with no line compiled out of both builds (certainly at risk): 49; in files with such lines (split unknown): 767
```

### The strongest case against this finding

The README states a rule for authors of `mutants.toml`, and the file breaks it, but the harm is to the record's meaning, not to any signer or verifier: no hidden survivor is shown. That is why this is claimed as informational. A second objection is scope: the rule and the tool are outside the pin's listed paths. The pinned `mutants.toml` and records carry the defect itself (the `same` lines and the counts), and the pinned `scripts/README.md` L38 sends the reader to the README that states the rule.

### Searches

`git grep` at the pin for `sha256sum`, `same program`, `"same"` and `` `same` `` over `notes/000011-bitcoin-upgrade` and `tools/mutate`: the only `same` commands in the note are mutants.toml L6, L82, L115, L124 and L135, all single-binary; the one other in `tools/mutate` is the selftest's L5, which hashes its sanitized binary; no note text exempts these sets from L46. `git grep -niE 'mutant|mutate|sanitiz'` over the note's chapters, appendices, `SOUNDNESS.md`, `README.md`, `scripts/README.md`, `check.sh` and `lean/README.md` found no statement that a same mutant was checked against a sanitized build.

### Limits

Nothing was built or run. Whether any particular mutant is same in the plain build and different in the sanitized one is inferred from reading, not observed.

### Relation to earlier records

GRV-137524, the parent, found no surviving mutant at verify.c L112 or hashsig.cpp low() and named no same mutant; it says only that verify.c L96's `uint32_t` to `uint16_t` narrowing fits the one type mutant recorded as same. Its pin entry for mutants.toml L1-13 says that verify's `same` hashes only the -O1 binary, and it reads README L46 and mutate.py L209-210. Its first follow-up, the question of this task, says that the verify and hashsig `same` commands hash only the -O1 binary while the sanitized stages run `checked` and `sanitized`, cites README L46 and mutate.py L209-210, and asks which of the 12 and 33 same mutants differ in the sanitized build; it leaves that open and does not name the faest, faest-portable and p521 sets. This record states the rule break for all five sets, counts 816 same mutants and shows that at least 49 lie in code both builds compile. GRV-131970, GRV-119648 and GRV-131689 describe the two verify.c builds, `SLACK=0` and `checked.h`; GRV-119665 lists every set's test stages. None of these four notes that `same` compares only the plain build. FND-187273, in review, reports that `scripts/sanitize.sh` never builds hashsig.cpp's ACVP variant under sanitizers; that is a different gap in a different script. FND-206014, in review, cites `tools/lean/README.md` the same way this record cites `tools/mutate/README.md`: by blob at the pinned commit, outside the pin's listed paths.

## Subagent verification

A Claude Code subagent read the pinned files and the out-of-list tool files listed under `evidence` with `git show` at the pinned commit, followed every command the five sets run (inline shell, `crt.py`, the test programs, and the `check.sh` and `lib.sh` wrappers), wrote and ran the two scripts in this record on those files, searched the platform with `duplicate_check` (three phrasings) and seven MCP searches, read the close hits with MCP get, and drafted this record. A third Claude Code subagent later re-ran both scripts (identical output), re-read `tools/check/lib.sh` L22, L93-98 and L113 and the parent record, and made the `MUTANTS` and parent wording exact. A fourth Claude Code subagent re-ran both scripts again (identical output), read the parent's follow-ups in its file on upstream main, and corrected how this record describes them. The operator checked its key line citations (mutants.toml L5-7, L82, L85, L115, L117, L124, L127, L135, L137; README L46; mutate.py L209-211; the record rows) against the pin.

## Reproduction script

Standard library only. It reads a checkout of the pinned commit, checks each blob id, and prints line numbers, counts and yes/no answers, not code. Run as `python3 -I check_same.py <checkout root at a9d52cd5>`.

```python
"""Standard library only. Reads a checkout of anthropics/crypto-notes at a9d52cd5 (argument: its root) and prints, for
note 000011's mutants.toml: blob ids of the files read; for each set with a `same` key, the files `same` hashes, the
binaries (-o) that `build` and each test stage write, which commands pass -fsanitize, and from the committed record
the per-file counts of mutants, `same` outcomes and kills by the stage that runs the sanitized binary. It also reports
the line numbers in tools/mutate where `same` is defined and where the `same` outcome is returned before the stages."""
import hashlib, re, sys, tomllib
from pathlib import Path
root = Path(sys.argv[1]); note = root / "notes/000011-bitcoin-upgrade"
def blob(p):
    b = p.read_bytes(); return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
names = ["notes/000011-bitcoin-upgrade/mutants.toml", "notes/000011-bitcoin-upgrade/scripts/README.md",
         "tools/mutate/README.md", "tools/mutate/mutate.py", "tools/mutate/selftest/mutants.toml"]
sets = tomllib.loads((note / "mutants.toml").read_text())
names += [f"notes/000011-bitcoin-upgrade/results/mutants-{s}.txt" for s, c in sets.items() if "same" in c]
for n in names:
    print("blob", blob(root / n), n)
toml_lines = (note / "mutants.toml").read_text().split("\n")
tot_same = tot_san = 0
for name, c in sets.items():
    if "same" not in c:
        continue
    cmds = {"build": c.get("build", ""), **c["test"]}
    hashed = c["same"].split()[1:]
    outs = {k: re.findall(r"-o (\S+)", v) for k, v in cmds.items()}
    san_cmds = [k for k, v in cmds.items() if "-fsanitize" in v]
    san_stage = [k for k, v in c["test"].items() if re.search(r"\./(checked|sanitized)\b", v)]
    same_line = next(i for i, l in enumerate(toml_lines, 1) if l.startswith("same =") and l.split('"')[1] == c["same"]
                     and any(t.startswith(f"[{name}]") for t in toml_lines[:i][::-1][:8]))
    hashes_sanitized = any(Path(h).name in ("checked", "sanitized") for h in hashed)
    print(f"[{name}] same at L{same_line} hashes {[Path(h).name for h in hashed]}; binaries written: "
          f"{ {k: v for k, v in outs.items() if v} }; -fsanitize in: {san_cmds}; stage running the sanitized binary: "
          f"{san_stage}; same hashes a sanitized binary: {hashes_sanitized}")
    rec = (note / f"results/mutants-{name}.txt").read_text().split("\n")
    i = next(i for i, l in enumerate(rec) if l.startswith("file\t")); head = rec[i].split("\t")
    for l in rec[i + 1:]:
        if not l:
            break
        f = dict(zip(head, l.split("\t")))
        k = sum(int(f[f"killed {s}"]) for s in san_stage)
        print(f"    record L{rec.index(l) + 1}: {f['file']}: mutants {f['mutants']}, same {f['same']}, killed by the sanitizer stage {k}")
        tot_same += int(f["same"]); tot_san += k
print("TOTAL same:", tot_same, "| TOTAL killed only at the sanitizer stage:", tot_san)
readme = (root / "tools/mutate/README.md").read_text().split("\n")
print("README rows naming same:", [i for i, l in enumerate(readme, 1) if l.startswith(("| same", "| `same`"))],
      "| L46 says the command has to cover every build that a stage tests:", "has to cover every build that a stage tests" in readme[45])
src = (root / "tools/mutate/mutate.py").read_text().split("\n")
ret = [i for i, l in enumerate(src, 1) if l.strip() == 'return "same"']
loop = [i for i, l in enumerate(src, 1) if re.match(r'\s+for stage, command in self\.config\["test"\]\.items\(\):', l)]
print("mutate.py: `same` returned at", ret, "| stage loop at", loop, "| return precedes the loop:", ret[0] < loop[0])
print("mutate.py: report names outcomes only for", re.findall(r'for outcome in \(([^)]*)\)', "\n".join(src)))
st = tomllib.loads((root / "tools/mutate/selftest/mutants.toml").read_text())["c"]
print("selftest [c]: same hashes", st["same"].split()[1:], "| build passes -fsanitize:", "-fsanitize" in st["build"],
      "| build writes", re.findall(r"-o (\S+)", st["build"]))
print("scripts/README.md L38 links tools/mutate/README.md:", "tools/mutate/README.md" in (note / "scripts/README.md").read_text().split("\n")[37])
```

Output at the pinned commit:

```
blob 6a30fcb52661915586f82fdadd25a1a2f26cd3cf notes/000011-bitcoin-upgrade/mutants.toml
blob 927125fa226b538ae75825f2f5107ac3145e13fb notes/000011-bitcoin-upgrade/scripts/README.md
blob ed79fc9046d0c32b1c28cbffdd6920f37c5f182b tools/mutate/README.md
blob 730af638bd4a45748d3b012903b3cce1b12f2571 tools/mutate/mutate.py
blob d9e4dec30758e03851eb0263113c9ed36f949d38 tools/mutate/selftest/mutants.toml
blob 20c03d454918004e753d976331ecc951800c6526 notes/000011-bitcoin-upgrade/results/mutants-verify.txt
blob e838a3597f854d27933c534cbdc6ffaca056d09d notes/000011-bitcoin-upgrade/results/mutants-faest.txt
blob 456c5cbd5faa042617f3b1f3abccc9ff94519516 notes/000011-bitcoin-upgrade/results/mutants-faest-portable.txt
blob f37782caa4687624914e8670cd1f8851fd084e9e notes/000011-bitcoin-upgrade/results/mutants-hashsig.txt
blob b0ae90a9e9509d1f001a944d5e08c8c85afe314a notes/000011-bitcoin-upgrade/results/mutants-p521.txt
[verify] same at L6 hashes ['verify']; binaries written: {'build': ['verify', 'checked']}; -fsanitize in: ['build']; stage running the sanitized binary: ['sanitized']; same hashes a sanitized binary: False
    record L8: scripts/vectors/verify.c: mutants 546, same 12, killed by the sanitizer stage 8
[faest] same at L82 hashes ['test']; binaries written: {'build': ['test'], 'sanitize': ['sanitized']}; -fsanitize in: ['sanitize']; stage running the sanitized binary: ['sanitize']; same hashes a sanitized binary: False
    record L9: scripts/faest/primitives.h: mutants 1079, same 517, killed by the sanitizer stage 19
    record L10: scripts/faest/relations.h: mutants 949, same 11, killed by the sanitizer stage 47
    record L11: scripts/faest/voleith.h: mutants 1381, same 26, killed by the sanitizer stage 38
[faest-portable] same at L115 hashes ['test']; binaries written: {'build': ['test'], 'sanitize': ['sanitized']}; -fsanitize in: ['sanitize']; stage running the sanitized binary: ['sanitize']; same hashes a sanitized binary: False
    record L9: scripts/faest/primitives.h: mutants 1079, same 203, killed by the sanitizer stage 23
[hashsig] same at L124 hashes ['hashsig']; binaries written: {'build': ['hashsig'], 'sanitize': ['sanitized']}; -fsanitize in: ['sanitize']; stage running the sanitized binary: ['sanitize']; same hashes a sanitized binary: False
    record L9: scripts/frontier/hashsig.cpp: mutants 1550, same 33, killed by the sanitizer stage 19
[p521] same at L135 hashes ['verify_time']; binaries written: {'build': ['verify_time'], 'sanitize': ['sanitized']}; -fsanitize in: ['sanitize']; stage running the sanitized binary: ['sanitize']; same hashes a sanitized binary: False
    record L8: scripts/validation/verify_time.c: mutants 969, same 14, killed by the sanitizer stage 9
TOTAL same: 816 | TOTAL killed only at the sanitizer stage: 163
README rows naming same: [26, 46] | L46 says the command has to cover every build that a stage tests: True
mutate.py: `same` returned at [210] | stage loop at [211] | return precedes the loop: True
mutate.py: report names outcomes only for ['"timeout", "survived"']
selftest [c]: same hashes ['box'] | build passes -fsanitize: True | build writes ['box']
scripts/README.md L38 links tools/mutate/README.md: True
```
