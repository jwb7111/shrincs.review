# Proposal: every deliverable carries a rerunnable last-mile check

Status: DRAFT, not adopted. Against protocol 0.3.5. Scripts: `docs/drafts/last-mile-proof/`.

## Problem

Records say "I compared", "I ran 250,000 cases", "I measured 24.8 s". A reviewer cannot tell a computed result
from a written one without redoing the task. An agent under time pressure can skip the work and write the
sentence anyway.

## Proposal

Each deliverable gives the **one final check its conclusion rests on**, in a form a reviewer can rerun in minutes.
It does not have to cover the whole investigation, only the last step.

```yaml
last_mile:
  claim: "what the conclusion rests on, one sentence"
  inputs: [{pin: PIN-R1-net-node, path: src/crypto/p521.cpp, blob: bb13073c...}]
  check: "python3 -I check.py LSE-001952"   # exact command; script inline or in evidence/, at most 80 lines
  output: "cases=250144 mismatches=0 digest=61a0c22bb85bed04"
  control: "with the carry broken: mismatches=239346"
  replay: exact          # exact | tolerance | not-replayable (say why)
```

Rules:

1. **A command, not prose.** A description can be rerun wrongly; see the first example below.
2. **The output contains a digest or count**, not just "PASS", so it cannot be written without running the check.
3. **Random checks seed from the lease ID**, so the output is unique to this lease and cannot be copied.
4. **A control**: one changed input that makes the check fail. A check that cannot fail shows nothing.
5. **Honest `not-replayable` costs no points**, like the guardrail disclosure in 6.5.
6. **Reading-only claims use anchors**: path, blob, lines and the SHA-256 of those lines. The gate checks these
   without running any code.

Who checks: the gate checks that the block is present and that the anchors hash correctly. The isolated runner
(protocol F2) or a reviewer in a `--network none` container reruns `exact` and `tolerance` checks. The review form
gains `last_mile: reproduced | differs | not-run`.

Needed path change: `lead-research` null results (`graveyard/GRV-*.md`) have no evidence folder today, so the
script must go inline or `graveyard/evidence/GRV-*/` must be allowed.

## Three merged tasks, tested

For each record, I tried to rerun its last step using only what the record contains. All pinned inputs matched the
blob hashes the records cite.

### Easy: TASK-003100 / GRV-000403 (vector file fingerprints)

- **Claim:** raw, LF-normalised and sorted-row digests of the two R1 CSV files behave as the record's table says.
- **As merged:** the steps are described in prose only. My first rerun, a shell pipeline, gave wrong digests
  because of my own bug.
- **With the block:** a 12-line script.
  ```
  $ python3 -I easy_rowhash.py keygen.csv signatures_valid.csv
  keygen.csv           raw=bb95274a3fdcca72 lf=1aa1a27ab6921b03 sorted=265ffa708b83cc07 sorted_dup=eb411de6ea5b40f5
  signatures_valid.csv raw=d63891b6bbc7076b lf=4e18447e78f47ba9 sorted=083b4dbb670fc920 sorted_dup=2de853ad63e07cc0
  ```
  All 8 digests in the record reproduce. `replay: exact`, under 1 s.

### Medium: TASK-003153 / GRV-000427 (P-521 fallback matches `__int128`)

- **Claim:** the portable 128-bit class gives the same results as native `__int128` for every operation the field
  code uses.
- **As merged:** "my emulation ... 250,000 cases ... no mismatches". The script and seed are not in the record, so
  **the last step cannot be rerun.**
- **With the block:** the emulation, rewritten from the description (31 lines), plus two anchors.
  ```
  $ python3 -I medium_emul.py LSE-001952
  cases=250144 mismatches=0 digest=61a0c22bb85bed04
  control (carry broken): mismatches=239346
  anchors: p521.cpp L72 LIMB_BITS{58}; L183-253: every 128-bit shift is ">> LIMB_BITS" (10 of 10)
  ```
  `replay: exact`, 4 s. A stronger check: build the pinned file twice, native and with the fallback forced. All 64
  pinned vectors give identical results on both builds.

### Hard: TASK-003132 / GRV-000435 (79,974 P-521 checks per block, 24.8 s)

- **Claim:** one 4 MWU block of `0xc4` spends runs 79,974 P-521 checks and stalls a node for about 25 s.
- **As merged:**

  | Part of the record | Rerunnable? | Result |
  |---|---|---|
  | Source constants | yes, by anchors | all at the cited lines |
  | Time per check, native and fallback | yes, `hard_p521_bench.sh`, about 20 s | 396-519 µs and 1,175-1,188 µs here; the record has 319 and 1,045 µs on M2 Max. Same order |
  | Block times and the five block hashes | **no** | the block builder is not in the record |

  The record's figures agree with one another (24.824 s / 79,974 = 310 µs per check, against its own 319 µs).
  That shows consistency, not that the blocks were run.
- **With the block:**
  ```yaml
  check: "python3 build_block.py --mocktime 1700000000"   # fixed keys, prints weight, checks, block hash
  output: "weight=3999960 checks=79974 block=6670505f40b55ea4..."   # exact part
  measured: "ConnectBlock 24.824 s, -par=1, M2 Max (bench log line)" # tolerance part
  replay: tolerance
  ```

### Summary

| Task | Rerunnable as merged | With the block |
|---|---|---|
| Easy | yes, after working out the prose | exact, under 1 s |
| Medium | **no** | exact, 4 s |
| Hard | partly | exact counts and hash; timing within a tolerance |

None of the three looks invented. Today, though, a reviewer can only tell that for two of them by redoing the
work.

## Relation to the Lean-proof discussion (PR #6020, group chat 2026-12-14)

In the chat, a contributor proposed taking a task, attaching a finished Lean proof and having others verify it
independently. They added two qualifications: it works "provided the task is suitable for formal verification",
and others must still check "the statement and assumptions against the specification".

This proposal is the general version of that idea:

- A Lean proof is a `last_mile` check with `replay: exact`. The check is `lake build`; the output is the theorem
  name and the axiom report.
- Most tasks cannot be formalised, including all three above. They need a script, a digest or a tolerance instead.
- Both qualifications still apply. A build or a matching digest shows that the check ran. It does not show that it
  checks the right thing. Reviewers still judge that. The block makes that judgement a matter of reading one short
  script, instead of redoing the task.

## Open questions

- Runner quota: 5 jobs per identity per day today. Reruns for reviews need their own quota.
- Should a `not-replayable` record get one extra reviewer?
- Phase-in: a gate warning (`last-mile.missing`) first, required one protocol version later.
