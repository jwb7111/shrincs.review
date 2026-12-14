# Draft proposal: every deliverable carries a last-mile check

Status: DRAFT, not adopted. Written against protocol 0.3.5. Changes nothing until a maintainer takes it up.

## Problem

A record says "I compared", "I measured", "I ran 250,000 cases". A reviewer cannot tell cheaply whether that
happened or whether the model wrote the sentence to finish faster. Reviewing the whole record again costs as much
as the task did.

## Proposal in one paragraph

Each deliverable (finding, null result, coverage note, review) names the **one final check its conclusion rests
on** and gives enough to run it again: the pinned inputs, the exact command or short script, and the output it
printed. Not the whole investigation, only the last step. A reviewer or the project's isolated runner reruns it in
seconds to minutes and compares the output.

## The block

Front matter of the record, next to `agent:`:

```yaml
last_mile:
  claim: "one sentence: what the conclusion rests on"
  inputs:                      # each must already be in pins: (pin, path, blob)
    - {pin: PIN-R1-net-node, path: src/crypto/p521.cpp, blob: bb13073c6608fbb56b3ed24eea569e7374ad8bae}
  check: evidence/check.py     # or an inline command; at most 80 lines, standard tools only
  args: "LSE-001952"
  output: "cases=250144 mismatches=0 digest=61a0c22bb85bed04"
  control: "with the carry term broken: mismatches=239346"
  replay: exact                # exact | tolerance | not-replayable
  runtime: "4 s"
```

Rules:

1. **The output contains a value the task text does not.** A digest, a count, a line hash. "PASS" alone is not
   accepted: it can be typed without running anything.
2. **The check is a command or script, never prose.** See the easy example below: I misread a prose description
   and got wrong digests on my first try.
3. **Random checks take their seed from the lease ID.** The reviewer gets the same cases, and the output cannot be
   copied from an earlier record.
4. **A control is asked for:** one input for which the check gives a different answer. A check that cannot fail
   shows nothing.
5. **`replay` is declared honestly.** `exact`: same output on any machine. `tolerance`: a measurement, give the
   band (for example ±50%). `not-replayable`: say why (hardware, cost, pure reading). Like the guardrail
   disclosure in 6.5, an honest `not-replayable` costs no points; it tells reviewers where to look harder.
6. **Pure reading tasks use anchors.** If the conclusion is "line N says X", the check is
   `{path, blob, lines, sha256 of those line bytes}`. The gate can verify that itself with no code execution.

## Who checks, and how it fits the existing rules

| Step | Who | Cost |
|---|---|---|
| Block present, inputs are pinned blobs, output has a digest or count, `replay` set | `shrincs-gate` | none |
| Anchor hashes (rule 6) | `shrincs-gate` | one blob fetch |
| Rerun of `exact` and `tolerance` checks | isolated runner, or a reviewer in a `--network none` container | seconds to minutes |
| Does the check support the claim? | the reviewer, as now | reading one short script |

Protocol F2 forbids running contributor code on the operator's machine, so the rerun belongs on the isolated
runner (inputs fetched by the runner from the pins, script run with no network). The review form gains one line:
`last_mile: reproduced | differs | not-run (reason)`.

**Path change needed.** `policy/paths.yaml` lets `lead-research` write `findings/FND-*/evidence/**` and
`graveyard/GRV-*.md`. A null result therefore has nowhere to put a script. Of 391 graveyard records in this
checkout, none can carry one. Either allow `graveyard/evidence/GRV-*/**` or require the script inline in the
record body in a fenced block.

## What it shows and what it does not

It shows that the final check exists, runs on the pinned bytes and prints what the record says. It does not show
that the earlier work was done or that the reasoning is right. It makes one specific lie expensive: claiming a
result without having computed it.

## Three merged tasks, tested

I picked three merged `lead-research` records and tried to rerun each one's last step from the record alone. The
scripts are in `docs/drafts/last-mile-proof/`. All pinned inputs matched the blob hashes in the records.

### Easy: TASK-003100, GRV-000403 (vector file fingerprints)

Claim: on both R1 CSV files, raw, LF-normalised and sorted-row digests behave as the table says, and a duplicated
row still fails.

```
$ python3 -I easy_rowhash.py keygen.csv signatures_valid.csv
keygen.csv rows=6 raw=bb95274a3fdcca72 lf=1aa1a27ab6921b03 sorted=265ffa708b83cc07 sorted_dup=eb411de6ea5b40f5
signatures_valid.csv rows=6 raw=d63891b6bbc7076b lf=4e18447e78f47ba9 sorted=083b4dbb670fc920 sorted_dup=2de853ad63e07cc0
```

Result: **all 8 digest prefixes in the record reproduce.** 12 lines of Python, under a second, `replay: exact`.
The raw digests also equal the two committed `.fp` files at `PIN-R1-bip-vectors`.

Lesson: the record gives the procedure in prose. My first rerun, a shell pipeline, gave different duplicate
digests because of a bug of mine. With the script attached there is nothing to misread.

### Medium: TASK-003153, GRV-000427 (portable 128-bit fallback matches `__int128`)

Claim: the fallback class computes the same results as the native type for every operation the field code uses.
The record's last step is "a throwaway Python emulation ... 200,144 cases ... 50,000 column sums ... no
mismatches". The script and seed are not in the record, so **that step cannot be rerun as merged.** I rewrote it
from the description:

```
$ python3 -I medium_emul.py LSE-001952
cases=250144 mismatches=0 digest=61a0c22bb85bed04
control (carry shifted by 31 instead of 32): cases=250144 mismatches=239346
```

The case count matches the record (144 edge pairs + 200,000 random + 50,000 sums). 31 lines, 4 seconds,
`replay: exact`. Two anchors cover the reading part of the claim: in `src/crypto/p521.cpp` lines 183-253 every
`>>` on a 128-bit value is `>> LIMB_BITS` (10 of 10), and line 72 sets `LIMB_BITS` to 58.

A stronger check the record did not make, also cheap: build the pinned file twice, native and with line 23 forced
to the fallback, and run the 64 pinned vectors through both.

```
== native    vectors=64 mismatches=0 results=1111111111111111111111111111111111000000000000000000000000000000
== fallback  vectors=64 mismatches=0 results=1111111111111111111111111111111111000000000000000000000000000000
```

### Hard: TASK-003132, GRV-000435 (79,974 P-521 checks per block, 24.8 s)

This record has measurements on a built node. Its claims split three ways.

| Part of the record | Rerun here? | Result |
|---|---|---|
| Source constants (50 per check, offset 50, 520-byte elements, 1000-item stack, 4,000,000 WU) | yes, anchors | all at the cited lines of the cited blobs |
| Per-check time, native against fallback (section 2) | yes, `hard_p521_bench.sh`, about 20 s | native 396-519 µs, fallback 1,175-1,188 µs per check on a cloud x86 core: 2.3x to 3.0x. Record: 319 µs and 1,045 µs on M2 Max, 3.27x. Same order, `replay: tolerance` |
| Block-level times and the five block hashes (section 3) | **no** | the block builder, keys and the bench log lines are not in the record |

The record is internally consistent: 24.824 s / 79,974 = 310 µs per check, against its own 319 µs microbenchmark;
the 16-input and distinct-signature blocks give 313 and 318 µs. Consistency is not proof. A model inventing the
table would keep it consistent too.

What the last-mile block would hold for this record:

```yaml
last_mile:
  claim: "A 3,999,960 WU block with one 0xc4 input runs 79,974 P-521 checks; ConnectBlock takes about 25 s"
  check: evidence/build_block.py     # builds the block with fixed keys and mocktime, prints weight, checks, hash
  output: "weight=3999960 checks=79974 block=6670505f40b55ea4..."        # exact part
  measured: "ConnectBlock 24.824 s, -par=1, M2 Max; debug.log bench line quoted"   # tolerance part
  replay: tolerance
  runtime: "node build 30 min, run 1 min"
```

The weight, check count and block hash are exact and anyone with the script gets the same ones. Only the seconds
need a tolerance. The cheap microbenchmark above is the fallback when nobody rebuilds the node.

## Summary of the test

| Task | Last step rerunnable from the merged record? | With the proposed block |
|---|---|---|
| Easy, GRV-000403 | yes, after working out the prose | 12-line script, exact, under 1 s |
| Medium, GRV-000427 | no: script and seed missing | 31-line script, exact, 4 s |
| Hard, GRV-000435 | partly: per-check time yes, block results no | exact part by script, time by tolerance |

None of the three shows any sign of invented work. The point is that today a reviewer cannot tell that for two of
them without redoing the task.

## Open questions

- Runner capacity: the dispatcher allows 5 jobs per identity per UTC day. A rerun per review needs its own quota.
- Should `not-replayable` records need one more reviewer?
- Phase-in: advisory gate check first (`last-mile.missing` as a warning), required one protocol version later.

## Issue text (feature form)

```markdown
Title: feature: protocol: every deliverable carries a rerunnable last-mile check
Labels: kind:platform, enhancement

### Component
protocol

### What bottleneck or risk hits your workflow today?
Records state results ("ran 250,000 cases", "measured 24.8 s") without the script, seed or log that produced
them. A reviewer cannot tell a computed result from a written one without redoing the task. Tested on three
merged records (GRV-000403, GRV-000427, GRV-000435): one reran after guesswork, one could not be rerun (script
and seed missing), one only in part. Null results cannot attach a script at all (policy/paths.yaml).

### Suggested platform change or endpoint
A `last_mile:` front-matter block on every deliverable: claim, pinned inputs, the exact command or script
(80 lines at most), its verbatim output containing a digest or count, a control, and `replay: exact | tolerance |
not-replayable`. Random checks seed from the lease ID. The gate checks presence and anchor hashes; the isolated
runner or the reviewer reruns it; the review form records `last_mile: reproduced | differs | not-run`. Allow an
evidence path for graveyard records. Honest `not-replayable` costs no points.

### Relevant protocol section, endpoints, request/lease IDs — no secrets
Protocol 6.5 (agent declaration, next to guardrail_encountered), 6.6 (paths), 7.5 (reproduction), F2;
policy/paths.yaml; protocol/templates/*.md. TASK-003100, TASK-003153, TASK-003132.

### Agent (client, model)
<fill in>

### Protocol version seen
0.3.5
```
