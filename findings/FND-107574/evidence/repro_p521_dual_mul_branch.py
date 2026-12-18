#!/usr/bin/env python3
"""Clean-room NIST P-521 model of BoringSSL ec_GFp_mont_add / ec_GFp_mont_dbl
(crypto/fipsmodule/ec/ec_montgomery.cc.inc L108-264) as invoked by dual-scalar
EC_POINT_mul -> ec_point_mul_no_self_test -> ec_point_add (ec.cc.inc L763-783).

Verifies:
1. Trigger: when [g_scalar]G == [p_scalar]P != O (even with distinct Jacobian Z),
   is_nontrivial_double == CONSTTIME_TRUE_W and ec_GFp_mont_add takes the early
   ec_GFp_mont_dbl branch (8 sqr, 10 mul, 12 add, 9 sub, 0 select, 4 nz = 43 ops).
2. Controls: distinct points, additive inverses (P + (-P)), and infinity (O + O)
   keep is_nontrivial_double == 0 and execute the non-doubling path
   (5 sqr, 11 mul, 3 add, 10 sub, 6 select, 4 nz = 39 ops).
"""
from dataclasses import dataclass

# NIST SP 800-186 / FIPS 186-5 P-521 (secp521r1) parameters
P = (1 << 521) - 1
A = (P - 3) % P
B = 0x0051953EB9618E1C9A1F929A21A0B68540EEA2DA725B99B315F3B8B489918EF109E156193951EC7E937B1652C0BD3BB1BF073573DF883D2C34F1EF451FD46B503F00
N = 0x01FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFA51868783BF2F966B7FCC0148F709A5D03BB5C9B8899C47AEBB6FB71E91386409
GX = 0x00C6858E06B70404E9CD9E3ECB662395B4429C648139053FB521F828AF606B4D3DBAA14B5E77EFE75928FE1DC127A2FFA8DE3348B3C1856A429BF97E7E31C2E5BD66
GY = 0x011839296A789A3BC0045C8A5FB42C7D1BD998F54449579B446817AFBD17273E662C97EE72995EF42640C550B9013FAD0761353C7086A272C24088BE94769FD16650

CONSTTIME_TRUE = (1 << 64) - 1
CONSTTIME_FALSE = 0


@dataclass
class OpCounts:
    sqr: int = 0
    mul: int = 0
    add: int = 0
    sub: int = 0
    select: int = 0
    nz: int = 0

    @property
    def total(self) -> int:
        return self.sqr + self.mul + self.add + self.sub + self.select + self.nz

    @property
    def mul_and_sqr(self) -> int:
        return self.sqr + self.mul


class FieldTracer:
    def __init__(self) -> None:
        self.c = OpCounts()

    def sqr(self, a: int) -> int:
        self.c.sqr += 1
        return (a * a) % P

    def mul(self, a: int, b: int) -> int:
        self.c.mul += 1
        return (a * b) % P

    def add(self, a: int, b: int) -> int:
        self.c.add += 1
        return (a + b) % P

    def sub(self, a: int, b: int) -> int:
        self.c.sub += 1
        return (a - b) % P

    def nz_mask(self, a: int) -> int:
        self.c.nz += 1
        return CONSTTIME_TRUE if (a % P) != 0 else CONSTTIME_FALSE

    def select(self, mask: int, a: int, b: int) -> int:
        self.c.select += 1
        return a if mask == CONSTTIME_TRUE else b


def affine_on_curve(pt):
    if pt is None:
        return True
    x, y = pt
    return (y * y - (x * x * x + A * x + B)) % P == 0


def affine_add(p1, p2):
    if p1 is None:
        return p2
    if p2 is None:
        return p1
    x1, y1 = p1
    x2, y2 = p2
    if x1 == x2:
        if (y1 + y2) % P == 0:
            return None
        lam = ((3 * x1 * x1 + A) * pow(2 * y1, P - 2, P)) % P
    else:
        lam = ((y2 - y1) * pow(x2 - x1, P - 2, P)) % P
    x3 = (lam * lam - x1 - x2) % P
    y3 = (lam * (x1 - x3) - y1) % P
    return (x3, y3)


def affine_mul(k: int, pt):
    k %= N
    res = None
    addend = pt
    while k:
        if k & 1:
            res = affine_add(res, addend)
        addend = affine_add(addend, addend)
        k >>= 1
    return res


def to_jacobian(pt, z: int):
    if pt is None:
        return (1, 1, 0)
    x, y = pt
    z2 = (z * z) % P
    z3 = (z2 * z) % P
    return ((x * z2) % P, (y * z3) % P, z % P)


def to_affine(jac):
    X, Y, Z = jac
    if Z % P == 0:
        return None
    zi = pow(Z, P - 2, P)
    zi2 = (zi * zi) % P
    zi3 = (zi2 * zi) % P
    return ((X * zi2) % P, (Y * zi3) % P)


def ec_GFp_mont_dbl_a_minus3(tr: FieldTracer, a):
    """Exact transcription of ec_montgomery.cc.inc L221-264 (a_is_minus3 == true)."""
    ax, ay, az = a
    delta = tr.sqr(az)
    gamma = tr.sqr(ay)
    beta = tr.mul(ax, gamma)

    ftmp = tr.sub(ax, delta)
    ftmp2 = tr.add(ax, delta)
    tmptmp = tr.add(ftmp2, ftmp2)
    ftmp2 = tr.add(ftmp2, tmptmp)
    alpha = tr.mul(ftmp, ftmp2)

    rx = tr.sqr(alpha)
    fourbeta = tr.add(beta, beta)
    fourbeta = tr.add(fourbeta, fourbeta)
    tmptmp = tr.add(fourbeta, fourbeta)
    rx = tr.sub(rx, tmptmp)

    delta = tr.add(gamma, delta)
    ftmp = tr.add(ay, az)
    rz = tr.sqr(ftmp)
    rz = tr.sub(rz, delta)

    ry = tr.sub(fourbeta, rx)
    gamma = tr.add(gamma, gamma)
    gamma = tr.sqr(gamma)
    ry = tr.mul(alpha, ry)
    gamma = tr.add(gamma, gamma)
    ry = tr.sub(ry, gamma)
    return (rx, ry, rz)


def ec_GFp_mont_add_model(a, b):
    """Exact transcription of ec_montgomery.cc.inc L121-217 (a != b pointers)."""
    tr = FieldTracer()
    ax, ay, az = a
    bx, by, bz = b

    z1nz = tr.nz_mask(az)
    z2nz = tr.nz_mask(bz)

    z1z1 = tr.sqr(az)
    z2z2 = tr.sqr(bz)
    u1 = tr.mul(ax, z2z2)

    two_z1z2 = tr.add(az, bz)
    two_z1z2 = tr.sqr(two_z1z2)
    two_z1z2 = tr.sub(two_z1z2, z1z1)
    two_z1z2 = tr.sub(two_z1z2, z2z2)

    s1 = tr.mul(bz, z2z2)
    s1 = tr.mul(s1, ay)

    u2 = tr.mul(bx, z1z1)
    h = tr.sub(u2, u1)
    xneq = tr.nz_mask(h)

    z_out = tr.mul(h, two_z1z2)

    z1z1z1 = tr.mul(az, z1z1)
    s2 = tr.mul(by, z1z1z1)

    r = tr.sub(s2, s1)
    r = tr.add(r, r)
    yneq = tr.nz_mask(r)

    # ec_montgomery.cc.inc L178-182
    is_nontrivial_double = (~xneq & CONSTTIME_TRUE) & (~yneq & CONSTTIME_TRUE) & z1nz & z2nz
    if is_nontrivial_double != 0:
        out = ec_GFp_mont_dbl_a_minus3(tr, a)
        return out, True, tr.c

    i = tr.add(h, h)
    i = tr.sqr(i)
    j = tr.mul(h, i)
    v = tr.mul(u1, i)

    x_out = tr.sqr(r)
    x_out = tr.sub(x_out, j)
    x_out = tr.sub(x_out, v)
    x_out = tr.sub(x_out, v)

    y_out = tr.sub(v, x_out)
    y_out = tr.mul(y_out, r)
    s1j = tr.mul(s1, j)
    y_out = tr.sub(y_out, s1j)
    y_out = tr.sub(y_out, s1j)

    x_out = tr.select(z1nz, x_out, bx)
    out_x = tr.select(z2nz, x_out, ax)
    y_out = tr.select(z1nz, y_out, by)
    out_y = tr.select(z2nz, y_out, ay)
    z_out = tr.select(z1nz, z_out, bz)
    out_z = tr.select(z2nz, z_out, az)
    return (out_x, out_y, out_z), False, tr.c


def run_case(label: str, g_scalar: int, p_point, p_scalar: int, z1: int, z2: int, expect_double: bool):
    lhs_aff = affine_mul(g_scalar, (GX, GY))
    rhs_aff = affine_mul(p_scalar, p_point)
    expected_aff = affine_add(lhs_aff, rhs_aff)

    # Distinct projective Z factors mimic independent scalar-mul outputs
    lhs_jac = to_jacobian(lhs_aff, z1)
    rhs_jac = to_jacobian(rhs_aff, z2)

    out_jac, took_dbl, counts = ec_GFp_mont_add_model(lhs_jac, rhs_jac)
    out_aff = to_affine(out_jac)

    assert affine_on_curve(out_aff), f"{label}: output not on P-521"
    assert out_aff == expected_aff, f"{label}: algebraic mismatch"
    assert took_dbl == expect_double, f"{label}: expected took_dbl={expect_double}, got {took_dbl}"

    print(
        f"[{label}] took_dbl_branch={took_dbl} "
        f"ops(total={counts.total}, mul+sqr={counts.mul_and_sqr}, "
        f"sqr={counts.sqr}, mul={counts.mul}, add={counts.add}, "
        f"sub={counts.sub}, select={counts.select}, nz={counts.nz}) "
        f"result_is_inf={out_aff is None} OK"
    )


def main() -> None:
    G = (GX, GY)
    assert affine_on_curve(G)
    P_pt = affine_mul(7, G)  # P = [7]G

    # 1. Trigger: [g_scalar]G == [p_scalar]P != O (g_scalar = 35, p_scalar = 5, P = [7]G)
    #    Uses distinct Jacobian Z1 = 0x12345, Z2 = 0x6789a to show projective equality triggers.
    run_case("TRIGGER_EQUAL_PRODUCTS", 35, P_pt, 5, 0x12345, 0x6789A, expect_double=True)

    # 2. Control A: distinct finite products ([36]G + [35]G)
    run_case("CONTROL_DISTINCT", 36, P_pt, 5, 0x12345, 0x6789A, expect_double=False)

    # 3. Control B: additive inverses ([-35]G + [35]G = O)
    run_case("CONTROL_INVERSE", N - 35, P_pt, 5, 0x12345, 0x6789A, expect_double=False)

    # 4. Control C: both infinity ([0]G + [0]P = O)
    run_case("CONTROL_INFINITY", 0, P_pt, 0, 0x12345, 0x6789A, expect_double=False)

    print("ALL CHECKS PASSED")


if __name__ == "__main__":
    main()
