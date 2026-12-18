#!/usr/bin/env python3
"""Clean-room reproduction and constant-time control for Mbed TLS P-521
mbedtls_ecp_check_privkey variable-time limb comparisons on ECDSA nonces.

Models Mbed-TLS/TF-PSA-Crypto commit 146811368f4f4bc754964def303b5775ab5eed42
(PIN-EXT-ext-mbedtls-p521):
  - drivers/builtin/src/ecp_curves.c L948-958 (secp521r1_n)
  - drivers/builtin/src/ecdsa.c L367, L412, L421 (mbedtls_ecdsa_sign_restartable)
  - drivers/builtin/src/ecp.c L2498, L2888-2896 (mbedtls_ecp_check_privkey)
  - drivers/builtin/src/bignum.c L940-1000 (mbedtls_mpi_cmp_mpi, mbedtls_mpi_cmp_int)
  - Control: drivers/builtin/src/bignum_core.c L135-169, L690-692 (mbedtls_mpi_core_lt_ct)
"""

from __future__ import annotations

import random

# Exact P-521 group order N from drivers/builtin/src/ecp_curves.c L948-958
SECP521R1_N_BYTES_LE = bytes([
    0x09, 0x64, 0x38, 0x91, 0x1E, 0xB7, 0x6F, 0xBB,
    0xAE, 0x47, 0x9C, 0x89, 0xB8, 0xC9, 0xB5, 0x3B,
    0xD0, 0xA5, 0x09, 0xF7, 0x48, 0x01, 0xCC, 0x7F,
    0x6B, 0x96, 0x2F, 0xBF, 0x83, 0x87, 0x86, 0x51,
    0xFA, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
    0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
    0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
    0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF,
    0xFF, 0x01,
])
SECP521R1_N = int.from_bytes(SECP521R1_N_BYTES_LE, "little")
EXPECTED_N = int(
    "01ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
    "fa51868783bf2f966b7fcc0148f709a5d03bb5c9b8899c47aebb6fb71e91386409",
    16,
)
assert SECP521R1_N == EXPECTED_N
assert SECP521R1_N.bit_length() == 521


def to_limbs(val: int, num_limbs: int, limb_bits: int) -> list[int]:
    mask = (1 << limb_bits) - 1
    return [(val >> (i * limb_bits)) & mask for i in range(num_limbs)]


def cmp_mpi_trace(x_limbs: list[int], y_limbs: list[int]) -> dict[str, int | bool]:
    """Exact model of mbedtls_mpi_cmp_mpi (bignum.c L940-984) for positive MPIs."""
    # Loop 1: scan X from top limb down to first non-zero limb (L944-948)
    scan_x = 0
    i = len(x_limbs)
    while i > 0:
        scan_x += 1
        if x_limbs[i - 1] != 0:
            break
        i -= 1

    # Loop 2: scan Y from top limb down to first non-zero limb (L950-954)
    scan_y = 0
    j = len(y_limbs)
    while j > 0:
        scan_y += 1
        if y_limbs[j - 1] != 0:
            break
        j -= 1

    if i == 0 and j == 0:
        return {"ret": 0, "scan_x": scan_x, "early_j_gt_i": False, "limb_cmp_iters": 0}
    if i > j:
        return {"ret": 1, "scan_x": scan_x, "early_j_gt_i": False, "limb_cmp_iters": 0}
    if j > i:
        return {"ret": -1, "scan_x": scan_x, "early_j_gt_i": True, "limb_cmp_iters": 0}

    # Loop 3: limb-by-limb comparison from i down to 1 (L974-981)
    limb_cmp_iters = 0
    while i > 0:
        limb_cmp_iters += 1
        if x_limbs[i - 1] > y_limbs[i - 1]:
            return {"ret": 1, "scan_x": scan_x, "early_j_gt_i": False, "limb_cmp_iters": limb_cmp_iters}
        if x_limbs[i - 1] < y_limbs[i - 1]:
            return {"ret": -1, "scan_x": scan_x, "early_j_gt_i": False, "limb_cmp_iters": limb_cmp_iters}
        i -= 1
    return {"ret": 0, "scan_x": scan_x, "early_j_gt_i": False, "limb_cmp_iters": limb_cmp_iters}


def check_privkey_vt_trace(pk: int, num_limbs: int, limb_bits: int) -> tuple[int, int, bool, int, int]:
    """Model of mbedtls_ecp_check_privkey (ecp.c L2890-2891) on pk with pk->n == N->n."""
    pk_limbs = to_limbs(pk, num_limbs, limb_bits)
    n_limbs = to_limbs(SECP521R1_N, num_limbs, limb_bits)

    t1 = cmp_mpi_trace(pk_limbs, [1])  # mbedtls_mpi_cmp_int(pk, 1)
    assert t1["ret"] >= 0
    t2 = cmp_mpi_trace(pk_limbs, n_limbs)  # mbedtls_mpi_cmp_mpi(pk, &grp->N)
    assert t2["ret"] < 0

    total_pk_reads = int(t1["scan_x"]) + int(t2["scan_x"]) + int(t2["limb_cmp_iters"])
    return (
        int(t1["scan_x"]),
        int(t2["scan_x"]),
        bool(t2["early_j_gt_i"]),
        int(t2["limb_cmp_iters"]),
        total_pk_reads,
    )


def check_privkey_ct_control(pk: int, num_limbs: int, limb_bits: int) -> tuple[int, int, bool]:
    """Constant-time control modeling mbedtls_mpi_core_lt_ct (bignum_core.c L135-169)
    and mbedtls_mpi_core_uint_le_mpi (bignum_core.c L690-692)."""
    pk_limbs = to_limbs(pk, num_limbs, limb_bits)
    n_limbs = to_limbs(SECP521R1_N, num_limbs, limb_bits)

    # Lower bound check: 1 <= pk scans all num_limbs without early exit
    ge_iters = 0
    nonzero_upper = 0
    for idx in range(num_limbs - 1, 0, -1):
        ge_iters += 1
        nonzero_upper |= pk_limbs[idx]
    ge_iters += 1
    ge_one = (nonzero_upper != 0) or (pk_limbs[0] >= 1)

    # Upper bound check: mbedtls_mpi_core_lt_ct(pk, N, num_limbs)
    lt_iters = 0
    ret = False
    done = False
    for idx in range(num_limbs, 0, -1):
        lt_iters += 1
        cond_gt = n_limbs[idx - 1] < pk_limbs[idx - 1]
        done = done or cond_gt
        cond_lt = pk_limbs[idx - 1] < n_limbs[idx - 1]
        ret = ret or (cond_lt and not done)
        done = done or cond_lt

    assert ge_one and ret
    return (ge_iters, lt_iters, False)


def classify_top_limb(pk: int) -> str:
    top = pk >> 512
    if top == 0x000:
        return "top==0x000"
    if top == 0x1FF:
        return "top==0x1FF"
    return "top in 0x001..0x1FE"


def run_suite(limb_bits: int, num_limbs: int) -> None:
    print(f"=== {limb_bits}-bit build ({num_limbs} limbs) ===")
    n_limbs = to_limbs(SECP521R1_N, num_limbs, limb_bits)
    print(f"N[top={num_limbs - 1}] = 0x{n_limbs[-1]:x}, N[top-1={num_limbs - 2}] = 0x{n_limbs[-2]:x}")

    boundary_cases = [
        ("pk = 1 (min, top=0x000)", 1),
        ("pk = 2^512 - 1 (max top=0x000)", (1 << 512) - 1),
        ("pk = 2^512 (min typical, top=0x001)", 1 << 512),
        ("pk = 511*2^512 - 1 (max typical, top=0x1FE)", 511 * (1 << 512) - 1),
        ("pk = 511*2^512 (min top=0x1FF)", 511 * (1 << 512)),
        ("pk = N - 1 (max, top=0x1FF, matching all-1 limbs)", SECP521R1_N - 1),
    ]
    for label, pk in boundary_cases:
        vt = check_privkey_vt_trace(pk, num_limbs, limb_bits)
        ct = check_privkey_ct_control(pk, num_limbs, limb_bits)
        print(
            f"  {label}: VT=(cmp1_scan={vt[0]}, cmpN_scan={vt[1]}, "
            f"early_j_gt_i={vt[2]}, limb_cmp={vt[3]}, pk_reads={vt[4]}) | "
            f"CT_control=(ge_iters={ct[0]}, lt_iters={ct[1]}, early_exit={ct[2]})"
        )

    # Monte Carlo verification over 10,000 deterministic uniform P-521 nonces
    rng = random.Random(20261218)
    samples = 10_000
    counts = {"top==0x000": 0, "top in 0x001..0x1FE": 0, "top==0x1FF": 0}
    ct_signatures = set()
    for _ in range(samples):
        pk = rng.randrange(1, SECP521R1_N)
        cls = classify_top_limb(pk)
        counts[cls] += 1
        c1, cN, early, lcmp, _ = check_privkey_vt_trace(pk, num_limbs, limb_bits)
        # Verify exact 1-to-1 distinguisher between the three top-limb classes
        if early:
            assert cls == "top==0x000" and c1 >= 2 and cN >= 2 and lcmp == 0
        elif lcmp == 1:
            assert cls == "top in 0x001..0x1FE" and c1 == 1 and cN == 1
        else:
            assert cls == "top==0x1FF" and c1 == 1 and cN == 1 and lcmp >= 2
        ct_signatures.add(check_privkey_ct_control(pk, num_limbs, limb_bits))

    assert len(ct_signatures) == 1, "Constant-time control must have a single trace signature"
    print(f"  Monte Carlo ({samples} nonces): class counts = {counts}")
    print(f"  VT distinguisher accuracy: 100.0% ({samples}/{samples}); CT control unique traces: {len(ct_signatures)}")


def main() -> None:
    p_zero = ((1 << 512) - 1) / (SECP521R1_N - 1)
    p_typ = (510 * (1 << 512)) / (SECP521R1_N - 1)
    p_1ff = (SECP521R1_N - 511 * (1 << 512)) / (SECP521R1_N - 1)
    print(f"Exact P-521 probabilities: P(top=0x000)={p_zero:.9f}, P(typical)={p_typ:.9f}, P(top=0x1FF)={p_1ff:.9f}, combined_qualifying={p_zero + p_1ff:.9f}")
    run_suite(64, 9)
    run_suite(32, 17)
    print("ALL CHECKS PASSED")


if __name__ == "__main__":
    main()
