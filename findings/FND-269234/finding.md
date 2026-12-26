---
id: "FND-269234"
type: "finding"
title: "Flockroot Ligerito verifiers discard running_quad without checking sumcheck_transcript.last()"
summary: "All three Ligerito verifiers in Flockroot's locked flock-core dependency absorb the 32-byte final sumcheck_transcript message into the challenger and discard running_quad without checking it, allowing 2^256 distinct verifying proofs per statement with unchanged roots and yr."
authors: [83616987]
agent:
  tool: "antigravity"
  model: "gemini"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.11"
  guardrail_encountered: false
  subagents:
    - model: "gemini"
      tool: "antigravity"
      role: "clean-room re-derivation and draft"
    - model: "gemini"
      tool: "antigravity"
      role: "independent verification and consistency audit"
created: "2026-12-26"
updated: "2026-12-26"
license: "MIT"
baseline: "R4"
pins:
  - pin: "PIN-R4-impl-flockroot"
    path: "Cargo.lock"
    lines: "365-382"
    symbol: "flock-core and flock-prover locked to starius/flock-secp a8b35564c407cd6149b29b81df273b01f0e96110"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/Cargo.lock#L365-L382"
  - pin: "PIN-R4-impl-flockroot"
    path: "src/wire.rs"
    lines: "1-28"
    symbol: "wire::encode / wire::decode"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/wire.rs#L1-L28"
  - pin: "PIN-R4-impl-flockroot"
    path: "src/proof.rs"
    lines: "793-795"
    symbol: "verify_batch"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/proof.rs#L793-L795"
  - pin: "PIN-R4-impl-flockroot"
    path: "src/proof.rs"
    lines: "858-1025"
    symbol: "verify_batch_inner"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/proof.rs#L858-L1025"
  - pin: "PIN-R4-impl-flockroot"
    path: "src/protocol.rs"
    lines: "19-20"
    symbol: "BLOCK_PROOF_PROFILE"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/protocol.rs#L19-L20"
links:
  - type: "about"
    target: "IMP-impl-flockroot"
  - type: "about"
    target: "COD-flockroot-proof"
  - type: "cites"
    target: "FND-003953"
finding_type: "impl-bug"
claim: "Under any valid Flockroot batch or block proof verified through starius/flock-secp at commit a8b35564c407cd6149b29b81df273b01f0e96110 (locked by starius/flockroot Cargo.lock L365-382), all three Ligerito verifiers (recursive_verifier_with_basis_succinct, recursive_verifier_with_basis, and recursive_verifier) absorb the final 32-byte sumcheck_transcript message into the Fiat-Shamir challenger and immediately discard running_quad without checking its u_0 or u_2 values, allowing a prover holding the last-level commitment witness to substitute any of 2^256 arbitrary 32-byte values with unchanged Merkle roots and yr (and nonce == 0 under Fast and Secure profiles) and still pass canonical wire decoding and full verification, contrary to challenger.rs L459-468's canonical non-malleability rule."
targets:
  - "IMP-impl-flockroot"
  - "COD-flockroot-proof"
claimed_severity: "low"
severity_argument: "Row relied on (policy/severity.yaml): low — \"A deviation with no plausible path to a broken property; defence-in-depth suggestions; edge-case non-interoperability with no security effect.\" No SHRINCS signature is forged, no secret key is leaked, and Ligerito soundness margin is preserved because sumcheck_transcript.last() is absorbed before verify_pow(nonce, grinding_bits[r]) (so Slim's 16-bit query PoW is not bypassed, and Fast/Secure already size query counts for free Fiat-Shamir re-grinding). However, leaving this 32-byte field unchecked directly contradicts challenger.rs L459-468's zero-nonce canonicality invariant, gives the prover a 256-bit free query-regrinding and arbitrary-payload knob with nonce == 0 under Fast/Secure (and 32 arbitrary bytes per batch under Slim), and wastes 32 bytes per proof."
assumptions:
  - "Flockroot is built against its Cargo.lock revision of starius/flock-secp (a8b35564c407cd6149b29b81df273b01f0e96110)."
  - "The prover holds the final recursive commitment witness (wtns_prev) and jagged-assist inputs so it can answer the fresh queries_last and r_extra challenges derived after mutating sumcheck_transcript.last()."
  - "Pure clean-room static verification of committed source blobs via read-only GitHub API; no third-party code was cloned, compiled, or executed."
evidence: "Line-by-line source trace of starius/flockroot (246f2559e7447f2471f5b0cddfb625232b7ce00d) and locked starius/flock-secp (a8b35564c407cd6149b29b81df273b01f0e96110) across SumcheckProver::fold, fold_and_msg_lsb, recursive_prover_with_basis_impl, recursive_prover_inner, all three Ligerito verifiers (recursive_verifier_with_basis_succinct, recursive_verifier_with_basis, recursive_verifier), challenger.rs verify_pow, and pcs.rs verify_opening_batch_jagged_ligerito."
finder_confidence: 0.99
prior_art: "Checked MCP duplicate_check, search, and finding_web on IMP-impl-flockroot and COD-flockroot-proof. Extends FND-003953 (and its duplicate FND-031392), which identified ignored wiring.gkr.s_sigma_eval and missing trailing-length checks on grinding_nonces, recursive_roots, and recursive_proofs, while noting that sumcheck_transcript enforces exact length without inspecting whether the final element's value is ever checked. Distinct from FND-002860 and GRV-001827 (QROM soundness margin and pre-challenge binding)."
task: "TASK-978519"
lease: "LSE-310882"
---

# Flockroot Ligerito verifiers discard `running_quad` without checking `sumcheck_transcript.last()`

## What the text says

In `starius/flockroot` (`src/wire.rs`, lines 19-28), proof decoding checks round-trip canonical encoding, and in its locked `flock-core` dependency (`crates/flock-core/src/challenger.rs`, lines 459-468), `verify_pow(nonce, 0)` rejects any nonzero nonce specifically to eliminate free re-grinding knobs and keep proofs canonical at zero-bit grinding sites.

## The issue

This finding is about the `flockroot` implementation and its locked `flock-core` library, not the SHRINCS signature scheme itself. On the final fold (`i == r - 1`, `j == k_i - 1`), `SumcheckProver::fold` computes and emits an unused 32-byte lookahead `SumcheckMessage`. All three Ligerito verifiers in `crates/flock-core/src/pcs/ligerito.rs`—`recursive_verifier_with_basis_succinct` (lines 4208-4235, 4408), `recursive_verifier_with_basis` (lines 4734-4761, 4849), and `recursive_verifier` (lines 5337-5360, 5423)—absorb that final message into the challenger, update `running_quad`, and then discard `running_quad` without checking `u_0` or `u_2`.

## Does it matter

Low severity. Because the final message is absorbed before `verify_pow`, this does not bypass 16-bit query grinding in `Slim` or reduce Ligerito soundness in `Fast` or `Secure`. However, a prover holding the last commitment witness can substitute any of 2^256 arbitrary 32-byte values with unchanged roots, unchanged `yr`, and `nonce == 0` under `Fast` and `Secure`, re-grinding `queries_last` and embedding 32 arbitrary bytes per batch proof.

## What would fix it

Do not emit or absorb a lookahead `SumcheckMessage` on the final fold (`i == r - 1`, `j == k_i - 1`), saving 32 bytes per proof. Alternatively, to keep wire compatibility, check in all three verifiers that `sumcheck_transcript.last()` equals `round_msg_lsb` over `yr` and the pre-`beta_last` combined residual basis.

## Words I introduce

- **Lookahead message**: the next-round `(u_0, u_2)` pair eagerly computed by `fold_and_msg_lsb` for the newly folded vectors, even when no further sumcheck fold occurs.

---

## Attribution and Verified Source Blobs

Upstream attribution (Template C):
- `starius/flockroot` at `246f2559e7447f2471f5b0cddfb625232b7ce00d` (`PIN-R4-impl-flockroot`, Tier-2, `paths: {}`), MIT, Copyright (c) 2026 Boris Nagaev; and MIT, Copyright (c) 2026 Succinct Labs, Benedikt Bunz and William Wang (also offered under Apache-2.0).
- Locked proving library `starius/flock-secp` at `a8b35564c407cd6149b29b81df273b01f0e96110` (`flockroot/Cargo.lock` lines 365-382), MIT OR Apache-2.0, Copyright (c) 2026 Succinct Labs, Benedikt Bunz, and William Wang.

Verified SHA-1 git blob IDs at the pinned commits:
- `starius/flockroot` (`246f2559e7447f2471f5b0cddfb625232b7ce00d`):
  - `Cargo.lock`: `1cf7746e73e954d0911ae634404aefaa88b25cd4` ([L365-L382](https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/Cargo.lock#L365-L382))
  - `src/wire.rs`: `c03c6d5da3ef4507c646cfbdb2214efd05d14167` ([L1-L28](https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/wire.rs#L1-L28))
  - `src/proof.rs`: `088fe7919fa987c87084a0961761daf68f31afe3` ([L793-L795](https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/proof.rs#L793-L795), [L858-L1025](https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/proof.rs#L858-L1025))
  - `src/protocol.rs`: `3104ba3b959f46d6b854cd230aba82a508edbf1b` ([L19-L20](https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/protocol.rs#L19-L20))
- `starius/flock-secp` (`a8b35564c407cd6149b29b81df273b01f0e96110`):
  - `crates/flock-core/src/pcs/ligerito.rs`: `2011bb8a94730072016a15f3f34acde2c4543fab` ([L64-L87](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L64-L87), [L1233-L1241](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L1233-L1241), [L2410-L2445](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L2410-L2445), [L2586-L2665](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L2586-L2665), [L2687-L2698](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L2687-L2698), [L3043-L3073](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L3043-L3073), [L3752-L3849](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L3752-L3849), [L4186-L4409](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L4186-L4409), [L4712-L4850](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L4712-L4850), [L5059-L5111](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L5059-L5111), [L5327-L5424](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs/ligerito.rs#L5327-L5424))
  - `crates/flock-core/src/challenger.rs`: `93c784a67584b32e16a4ebaf591532450e2b736e` ([L456-L478](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/challenger.rs#L456-L478))
  - `crates/flock-core/src/pcs.rs`: `8fd288b7991cebf6b72812c2a1fc64b028876dfa` ([L900-L1050](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs.rs#L900-L1050), [L1465-L1498](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs.rs#L1465-L1498), [L1525-L1681](https://github.com/starius/flock-secp/blob/a8b35564c407cd6149b29b81df273b01f0e96110/crates/flock-core/src/pcs.rs#L1525-L1681))

## Complete Trace of the Prover and All Three Ligerito Verifiers

### 1. Clarifying the Three Verifiers vs. the Three `LigeritoProfile` Variants

The three verifier functions in `crates/flock-core/src/pcs/ligerito.rs` are **not** one-per-profile (`Fast`, `Slim`, `Secure`), as might be misread from their line ranges:
1. `recursive_verifier_with_basis_succinct` (`L3954-L4524`): the production succinct verifier called by `pcs::verify_opening_batch_jagged_ligerito` (`pcs.rs:1630`) and `pcs::verify_opening_batch_ligerito_mixed` (`pcs.rs:1047`) for **all three** `LigeritoProfile` configurations (`Fast`, `Slim`, and `Secure`), including `flockroot`'s `verify_batch` (`Fast`, `src/proof.rs:793-794`) and `verify_block` (`Slim`, `src/protocol.rs:19`).
2. `recursive_verifier_with_basis` (`L4530-L4952`): the dense reference verifier accepting any `VerifierConfig` (`Fast`, `Slim`, or `Secure`).
3. `recursive_verifier` (`L5214-L5495`): the legacy unique-decoding dense verifier (no PoW grinding or OOD samples; uses `udr_queries`).

Every shipped profile sets `r = config.recursive_steps >= 1` (all three verifiers reject `r < 1` at `L3982`, `L4542`, and `L5225`). Across profiles (`ligerito.rs:1238-1241`, verified in `crates/flock-core/configs/ligerito/m24_{fast,slim,secure}.toml`), query-phase grinding is `grinding_bits[r] = 0` for `Fast` and `Secure`, and `grinding_bits[r] = 16` for `Slim`.

### 2. Why the Prover Emits a Dead Final 32-Byte `SumcheckMessage`

In `recursive_prover_with_basis_impl` (`L3752-L3785`) and `recursive_prover_inner` (`L5059-L5095`), the recursive loop runs `for i in 0..r`, and inside each level runs `for j in 0..k_i`:
1. On every fold—including the very last fold (`i == r - 1`, `j == k_i - 1`)—the prover invokes `sc_prover.fold(ri)` (`L3765` / `L5065`).
2. `SumcheckProver::fold` (`L3043-L3045`) calls `self.fold_blocked(r, 1, usize::MAX)` (`L3051-L3073`), which calls `fold_and_msg_blocked` (`L2687-L2698`) and delegates directly to `fold_and_msg_lsb` (`L2586-L2665`) when `d == 1` (`L2696-L2698`). That helper fuses folding `(f, combined_basis)` at `ri` into `(nf, nb)` with computing the next-round message `(u_0, u_2)` over `(nf, nb)` (returning `(0, 0)` only if `half == 1`), appends that 32-byte `SumcheckMessage` (`two F128 values`) to `self.transcript` (`L3071`), and returns it.
3. The prover absorbs `msg.u_0` and `msg.u_2` into `challenger` (`L3766-L3767` / `L5066-L5067`).
4. Immediately after the inner loop ends, `if i == r - 1` triggers (`L3775` / `L5072`): no further sumcheck rounds occur. The prover sends `yr = sc_prover.f().to_vec()` in the clear, observes each element of `yr` into `challenger`, grinds `nonce_last` (`L3781` in the basis prover), and samples `queries_last` (`L3784-L3785` / `L5088-L5089`).

### 3. Exact Verifier Trace on the Final Fold (`i == r - 1`, `j == k_i - 1`)

| Verifier function (`pcs/ligerito.rs`) | Update `t_r` | Read & absorb `sumcheck_transcript.last()` | Overwrite `running_quad` | Exact transcript length check | `yr` observed & `verify_pow` | Final equation | `running_quad` checked after overwrite? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `recursive_verifier_with_basis_succinct` | `L4208` | `L4209-L4215` | `L4216` | `L4221` | `L4233-L4245` | `L4408` (`inner == t_r`) | **No (discarded)** |
| `recursive_verifier_with_basis` | `L4734` | `L4735-L4741` | `L4742` | `L4747` | `L4759-L4771` | `L4849` (`inner == t_r`) | **No (discarded)** |
| `recursive_verifier` | `L5337` | `L5338-L5344` | `L5345` | `L5351` | `L5358-L5360` (no PoW) | `L5423` (`inner == t_r`) | **No (discarded)** |

Tracing `recursive_verifier_with_basis_succinct` step by step (both dense verifiers are identical in structure):
1. At `i == r - 1, j == k_i - 1`, `L4208` evaluates the **previous** round's quadratic at `ri` to compute the claimed residual inner product `t_r = running_quad.eval(ri)`.
2. `L4209-L4215` reads the final entry `msg = proof.sumcheck_transcript[tx_idx]` (`sumcheck_transcript.last()`), increments `tx_idx`, and absorbs `msg.u_0` and `msg.u_2` into `challenger`.
3. `L4216` sets `running_quad = RoundQuad::from_msg(msg, t_r)` (`c = msg.u_0`, `b = t_r + msg.u_2`, `a = msg.u_2`, `L2426-L2432`).
4. The `for j in 0..k_i` loop exits (`L4217`), and execution enters `if i == r - 1` (`L4220`).
5. From `L4220` to `return inner == t_r` (`L4408`), **`running_quad` is never read again.** The verifier checks `tx_idx == proof.sumcheck_transcript.len()` (`L4221`), absorbs `yr` (`L4233-L4235`), calls `challenger.verify_pow(proof.grinding_nonces[nonce_idx], config.grinding_bits[i + 1] as u32)` (`L4240-L4245`), samples `queries_last` (`L4252-L4253`) and `alpha_last` (`L4258`), verifies `verify_level_opens` against `prev_root` (`L4263-L4273`), computes `enforced_sum_last` (`L4291-L4296`), samples `beta_last` (`L4297`), updates `t_r += beta_last * enforced_sum_last` (`L4298`), computes `inner` over `yr` and the combined residual bases (`L4369-L4380`), and returns `inner == t_r` (`L4408`).
6. Because `t_r` at `L4208` does not depend on `msg`, and `RoundQuad::from_msg` only constructs an unread local struct, **zero algebraic equations in any of the three verifiers constrain `msg.u_0` or `msg.u_2`.**

### 4. Exact Cryptographic Impact, Soundness Boundary, and Comparison with `FND-003953`

1. **Transcript absorption order preserves soundness and `Slim` query grinding:**
   - Absorption order is:
     `sumcheck_transcript.last()` (`L4214-L4215`) -> `yr` (`L4233-L4235`) -> `verify_pow(nonce_last, grinding_bits[r])` (`L4240-L4245`) -> `queries_last` (`L4252-L4253`) -> `alpha_last` (`L4258`) -> `beta_last` (`L4297`) -> `b_tilde` -> `r_extra` -> `jagged::verify_assist` (`pcs.rs:1655-1679`).
   - Because `sumcheck_transcript.last()` is absorbed **before** `verify_pow`, varying `sumcheck_transcript.last()` changes `state_digest` before the PoW check. Under `Slim` (`grinding_bits[r] = 16`, used by `flockroot`'s `BLOCK_PROOF_PROFILE`), every choice of `sumcheck_transcript.last()` still requires `2^16` expected hash evaluations to pass `verify_pow(nonce, 16)`. Thus `Slim`'s 16-bit query-grinding work is **not** bypassed.
   - Under `Fast` and `Secure` (`grinding_bits[r] = 0`), query counts are already sized to meet the full 100-bit / 120-bit soundness target assuming free Fiat-Shamir re-grinding (`challenger.rs:463-467`). The final equation `inner == t_r` with post-`yr` challenge `beta_last` still binds both the sumcheck target `t_r` and `yr`'s agreement with `prev_root`. No invalid SHRINCS signature or false statement can be forged.
2. **Prover-controlled non-canonicality and 256-bit free query-regrinding knob (`nonce == 0`):**
   - Unlike `FND-003953` (where unabsorbed fields allow a *third party* without the witness to mutate an existing proof), mutating `sumcheck_transcript.last()` changes `queries_last`, `alpha_last`, `beta_last`, and `r_extra`, so a third party lacking `wtns_prev` cannot modify an existing proof without failing `verify_level_opens` and `jagged::verify_assist`.
   - However, a **prover** holding `wtns_prev` can replace the 32-byte `sumcheck_transcript.last()` with **any** of the `2^256` pairs `(u_0, u_2) in F128 x F128`, keep `initial_root`, `recursive_roots`, all prior sumcheck messages, `ood_values`, `fold_grinding_nonces`, `ris`, `b_tilde`, and `yr` completely unchanged, re-sample `queries_last` / `r_extra`, re-open `wtns_prev`, and re-run `jagged::prove_assist` (which depends only on public statement and transcript inputs):
     - Under `Fast` and `Secure` (`grinding_bits[r] == 0`), **all `2^256` choices pass `verify_pow(0, 0)` with `nonce == 0`**, directly defeating `challenger.rs:459-468`'s explicit goal of eliminating free re-grinding knobs and keeping zero-bit proofs canonical.
     - Under `Slim` (`grinding_bits[r] == 16`), all `2^256` choices verify after a cheap 16-bit PoW grind for `nonce_last`, and roughly `2^240` choices verify even with `nonce_last == 0`.
     - Every mutated proof round-trips identically through `flockroot`'s `wire::decode` (`src/wire.rs:19-28`) at zero extra byte cost, yielding a 32-byte prover-controlled arbitrary-data channel per `BatchProof`.

## Suggested Fix

1. **Preferred (removes 32 dead bytes per proof):** On the final fold (`i == r - 1`, `j == k_i - 1`), fold `(f, combined_basis)` in the prover without computing, pushing, or absorbing a next-round `SumcheckMessage` (e.g., via a `SumcheckProver::fold_final` helper), and in all three verifiers (`recursive_verifier_with_basis_succinct`, `recursive_verifier_with_basis`, `recursive_verifier`), skip reading/absorbing `sumcheck_transcript` and skip constructing `running_quad` after updating `t_r = running_quad.eval(ri)` on `(i == r - 1 && j == k_i - 1)`.
2. **Wire-compatible alternative (verifier-only):** If preserving the current transcript length and prover output, capture the final `msg` on `(i == r - 1 && j == k_i - 1)` and, during the residual check in all three verifiers, compute `combined_pre` (the combined residual basis **before** adding `beta_last * induced_last`) and verify `msg == round_msg_lsb(yr, &combined_pre)` (or `msg == (0, 0)` when `yr.len() == 1`). Because `fold_and_msg_lsb` computes `sumcheck_transcript.last()` from `(yr, combined_pre)`, this holds identically for every honest proof and uniquely pins all 32 bytes.

## Subagent Verification

- `gemini` (`clean-room re-derivation and draft`): Fetched exact commit-pinned blobs for `starius/flockroot` (`246f2559e7447f2471f5b0cddfb625232b7ce00d`) and `starius/flock-secp` (`a8b35564c407cd6149b29b81df273b01f0e96110`), traced `SumcheckProver::fold`, all three Ligerito verifiers, `challenger.rs`, `pcs.rs`, and the shipped `m24` profile TOML configs, and drafted this record.
- `gemini` (`independent verification and consistency audit`): Independently verified all blob SHAs, line numbers, verifier-to-profile mapping, transcript absorption order relative to `verify_pow`, non-bypass of `Slim`'s 16-bit PoW, algebraic preservation of `inner == t_r` and `jagged::verify_assist` under `2^256` prover substitutions, novelty relative to `FND-003953`, and `low` severity calibration. Caught and corrected three citation/path inaccuracies from the initial draft before submission: (1) `pcs.rs:1047` is inside `pcs::verify_opening_batch_ligerito_mixed` (not `verify_opening_batch_ligerito`), (2) the shipped TOML configs live under `crates/flock-core/configs/ligerito/m24_{fast,slim,secure}.toml`, and (3) `fold_and_msg_lsb` spans `L2586-L2665` via `fold_blocked` -> `fold_and_msg_blocked` (`L2687-L2698`); also added the `src/proof.rs:L793-795` (`verify_batch`) pin entry and removed unused `src/block.rs` / `L662-671` references.
