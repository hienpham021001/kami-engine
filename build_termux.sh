#!/data/data/com.termux/files/usr/bin/sh
# Build ngay tren dien thoai bang Termux (CHUA KIEM CHUNG - ban dang tao khong co Termux/NDK de thu).
# Can: pkg install clang openjdk-17   (de co jni.h)
set -e
JNI=$(find "$PREFIX" -name jni.h 2>/dev/null | head -1); [ -n "$JNI" ] || { echo "Khong thay jni.h (pkg install openjdk-17)"; exit 1; }
JD=$(dirname "$JNI"); MD=$(dirname "$(find "$PREFIX" -name jni_md.h 2>/dev/null | head -1)")
mkdir -p libs/arm64-v8a
clang++ -shared -fPIC -O3 -std=c++17 -ffp-contract=off -fno-fast-math -I"$JD" -I"$MD" \
  engine.cpp jni_bridge.cpp -o libs/arm64-v8a/libkamiengine.so -llog -Wl,-z,max-page-size=16384
echo "Xong: libs/arm64-v8a/libkamiengine.so"
