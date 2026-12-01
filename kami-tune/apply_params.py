#!/usr/bin/env python3
"""Tao tuned_params.h tu params_best.json. Dat file nay canh engine.cpp (cung thu muc) roi build lai .so:
engine.cpp tu dong dung trong so da chinh khi thay tuned_params.h. Xoa file nay = tro ve ban goc."""
import json, sys
p = json.load(open(sys.argv[1] if len(sys.argv) > 1 else "params_best.json"))["params"]
open("tuned_params.h", "w").write("#define KAMI_BAKE_VALUES {" + ",".join("%.6f" % x for x in p) + "}\n")
print("da tao tuned_params.h")
