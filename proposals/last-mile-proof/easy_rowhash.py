# Last-mile check for GRV-000403 (TASK-003100). Usage: python3 -I easy_rowhash.py keygen.csv signatures_valid.csv
# Inputs: AppliedPQC/shrincs-rs at e4b37e8c7536ae54f616f55d7e5f73970ad18918, tests/upstream/*.csv
import hashlib, sys
def h(b): return hashlib.sha256(b).hexdigest()[:16]
def join(lines): return b"".join(l + b"\n" for l in lines)
for path in sys.argv[1:]:
    raw = open(path, "rb").read()
    lines = raw.replace(b"\r\n", b"\n").split(b"\n")[:-1]
    hdr, rows = lines[0], lines[1:]
    dup = [rows[0], rows[0]] + rows[2:]          # row 2 replaced by a second copy of row 1
    print(path, "rows=%d" % len(rows), "raw=" + h(raw), "lf=" + h(join(lines)),
          "sorted=" + h(join([hdr] + sorted(rows))), "sorted_dup=" + h(join([hdr] + sorted(dup))))
