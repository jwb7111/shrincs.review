# Last-mile check for GRV-000427 (TASK-003153). Usage: python3 -I medium_emul.py <lease ID>
# Model of the fallback uint128_t in src/crypto/p521.cpp L30-66 (64-bit words only) vs exact integers.
import hashlib, random, sys
M = (1 << 64) - 1
def mul(lo, b):                      # L44-52, left operand has hi == 0
    a0, a1, b0, b1 = lo & 0xffffffff, lo >> 32, b & 0xffffffff, b >> 32
    p00, p01, p10, p11 = a0*b0 & M, a0*b1 & M, a1*b0 & M, a1*b1 & M
    mid = ((p00 >> 32) + (p01 & 0xffffffff) + (p10 & 0xffffffff)) & M
    return (((mid << 32) & M) | (p00 & 0xffffffff), (p11 + (p01 >> 32) + (p10 >> 32) + (mid >> 32)) & M)
def add(a, b):                       # L54-58
    lo = (a[0] + b[0]) & M
    return (lo, (a[1] + b[1] + (lo < a[0])) & M)
def shr(a, n):                       # L63-66
    return (((a[0] >> n) | (a[1] << (64 - n))) & M, a[1] >> n)
val = lambda a: a[0] | a[1] << 64
rng = random.Random(sys.argv[1])     # seed = lease ID
edge = [0, 1, 2, 2**32-1, 2**32, 2**58-1, 2**58, 2**59+3, 2**60-1, 2**63, 2**64-2, 2**64-1]
pairs = [(x, y) for x in edge for y in edge] + [(rng.getrandbits(64), rng.getrandbits(64)) for _ in range(200000)]
bad, h = 0, hashlib.sha256()
for x, y in pairs:
    p = mul(x, y); s = add(p, p) if x*y < 2**127 else p
    bad += val(p) != x*y or val(shr(p, 58)) != x*y >> 58 or val(s) != (x*y*2 if x*y < 2**127 else x*y)
    h.update(val(shr(p, 58)).to_bytes(16, 'big'))
for _ in range(50000):               # nine-term column sums shaped like Mul's
    t = [(rng.getrandbits(60), rng.getrandbits(61)) for _ in range(9)]
    acc = (0, 0)
    for x, y in t: acc = add(acc, mul(x, y))
    exact = sum(x*y for x, y in t)
    bad += val(acc) != exact or val(shr(acc, 58)) != exact >> 58
    h.update(val(shr(acc, 58)).to_bytes(16, 'big'))
print(f"cases={len(pairs)+50000} mismatches={bad} digest={h.hexdigest()[:16]}")
