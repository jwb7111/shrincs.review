#!/bin/sh
# Last-mile check for GRV-000435 section 2 (TASK-003132), also the differential check for GRV-000427.
# Builds the node's P-521 verifier at PIN-R1-net-node twice (native __int128, forced fallback), runs the 64
# pinned vectors through both, then times vector 4 x1000. Needs curl, g++ (C++20), python3. Run in an empty dir.
set -eu
N=https://raw.githubusercontent.com/shrincsnet/bitcoin-dev/d8b78453361927175ce9c3c4465bd9294659f26a
HERE=$(cd "$(dirname "$0")" && pwd)
for f in crypto/p521.cpp crypto/p521.h crypto/sha512.cpp crypto/sha512.h crypto/common.h compat/endian.h compat/byteswap.h test/data/p521_schnorr_vectors.json; do
  mkdir -p "native/$(dirname $f)"; curl -sSf -o "native/$f" "$N/src/$f"; done
cp -r native fallback
sed -i '23s/#ifdef __SIZEOF_INT128__/#if 0/' fallback/crypto/p521.cpp
python3 -I -c "
import json
for v in json.load(open('native/test/data/p521_schnorr_vectors.json')):
    print(v['msg'] or '-', v['sig'] or '-', v['pubkey'] or '-', int(v['valid']))" > vectors.txt
for v in native fallback; do
  g++ -O2 -std=c++20 -I$v "$HERE/hard_p521_bench.cpp" $v/crypto/p521.cpp $v/crypto/sha512.cpp -o run_$v
  echo "== $v"; ./run_$v vectors.txt
done
