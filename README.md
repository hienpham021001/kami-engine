# KamiEngine (.so) – engine Cờ Tướng Kami bản C++

Port 1-1 từ engine JS `MAINACTIVITY 9_10 DemNguoc` (= fixed20). Giữ nguyên thuật toán: PVS, LMR, futility, LMP,
null-move, razoring, IID, quiescence, TT 2-bucket, eval + cache, luật lặp nước/chiếu dai, moveSafe, ponder.

## Đã kiểm chứng (trên máy x86, bản host)
- Perft khớp chuẩn: 44 / 1.920 / 79.666 / 3.290.240 / 133.312.995.
- 25 thế cờ (khai cuộc → tàn cuộc) tìm ở depth 9 và 4 thế có lặp nước ở depth 8: **cùng nước đi, cùng điểm, cùng số nút**
  với bản JS (test `tools/ref_d9.txt`, `tools/ref_rep.txt`).
- Tốc độ cùng máy: JS ≈ 0,8–1,1 Mnps, C++ ≈ 1,9–2,0 Mnps (perft 12–15 → 34 Mn/s). Trên ARM điện thoại cần đo lại.
- CHƯA kiểm chứng: biên dịch NDK/ARM (không có NDK ở môi trường tạo), chạy thật trong Sketchware Pro. `jni_bridge.cpp` mới
  được kiểm tra cú pháp với jni.h giả. Hãy chạy CI (bên dưới) và test `perft()` trên máy thật trước.
- Chưa có đa luồng (Lazy SMP): engine dùng biến toàn cục, mỗi lần 1 luồng.

## Build .so (chọn 1)
1. **GitHub Actions (dễ nhất):** đẩy thư mục này lên 1 repo → tab Actions → `build-so` → tải artifact `kamiengine-so`
   (có `arm64-v8a/` và `armeabi-v7a/`). CI tự chạy test so khớp với JS trước khi build.
2. **Android Studio / NDK:** `ANDROID_NDK_HOME=... ./build_ndk.sh`
3. **Termux:** `build_termux.sh` (chưa thử).
Đừng đổi `-ffp-contract=off` trong CMake: nếu bật FMA trên ARM64, điểm số sẽ lệch nhẹ so với JS.

## Gắn vào Sketchware Pro
1. Sketchware Pro → Native Library Manager → thêm `libkamiengine.so` (ít nhất arm64-v8a).
2. Thêm `java/kami/engine/KamiEngine.java` (đúng package `kami.engine`, tên lớp `KamiEngine` – tên hàm JNI phụ thuộc vào đây).
3. Khởi động: `if(!KamiEngine.init()) { /* dùng engine JS dự phòng */ }`
4. Tìm nước (LUỒNG NỀN):
```java
String b = KamiEngine.boardToString(board);            // 90 ký tự, hàng 0 = quân đen
int[] mv = KamiEngine.legalMoves(b, redToMove);        // nước dạng from|(to<<7)
KamiEngine.Result r = KamiEngine.search(b, redToMove, mv, null, 30, 3000, 0, 0, 0, plyCount, rep);
int fr=KamiEngine.fromRow(r.move), fc=KamiEngine.fromCol(r.move), tr=KamiEngine.toRow(r.move), tc=KamiEngine.toCol(r.move);
```
5. Lịch sử lặp nước: `new KamiEngine.RepBuilder().add(board0,true,false).add(board1,false,capture1)...build()` (vị trí 0 → hiện tại).
   `rep = null` thì tắt luật lặp. `KamiEngine.stop()` ngắt tìm kiếm từ luồng khác.
6. `pen[]` = điểm phạt từng nước (khớp `pen` của bản JS), `d0/hintMove/hintScore` = gợi ý từ khai cuộc như bản JS.

## Khôi phục kiểm thử so với JS
`node tools/gen_ref.js 9` (cần `tools/eng.js`) sinh `ref.txt`; `./kami_test ref.txt` so sánh.
