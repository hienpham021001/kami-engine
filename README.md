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


## Cap nhat (v2)
- Bang bam (TT) 16MB -> 32MB (`KAMI_TT_BITS=21`). Ban test so khop voi JS bien dich voi 20 bit nen van khop tung nut.
- `KamiEngine.java`: luong engine rieng (stack 16MB) + ponder 4 ung vien (`PONDER_N`), `ponderStart/ponderCancel/abortAll/ponderTake`.
- Tran depth ban native: do sau goc + 30 (toi da 48): 40/42/44/46 cho 4 muc do kho. Thoi gian (cap 10/12/14/16s, quy tac 0.85) la gioi han that su. Nut Goi y giu tran depth goc.
- `deep_test.cpp`: kiem tra an toan o depth 48 duoi ASAN/UBSAN (da chay sach, depth 47 o tan cuoc).


## Cap nhat (v3) - Lazy SMP da luong
- `engine.cpp` viet lai theo `struct Worker` (moi luong 1 ban co/heuristic/cache rieng) + TT dung chung khong khoa (XOR kiem tra toan ven).
- `setThreads(n)`: n luong, luong phu bo qua do sau kieu Stockfish, chi de lam day TT; luong chinh quyet dinh nuoc di
  (lay ket qua luong phu chi khi no hoan tat do sau lon hon). Mac dinh 1 luong => van khop tung nut voi ban JS.
- Java: `KamiEngine.setThreads()`, `defaultThreads()` = min(4, so nhan - 1); ponder chi dung mot nua so luong.
- Kiem thu: `mt_test.cpp` (hop le, stop() kip thoi, lap lai), da chay sach duoi ThreadSanitizer va ASAN; 1 luong van khop JS.
- Thoi gian moi muc: 8/10/12/14 giay; log hien thi `do sau/giay` (vd 14/8s).


## Cap nhat (v4)
- Ponder song song: `searchW(wid,...)` (worker rieng, 1 luong, chia se TT). So worker ponder = min(4, so nhan / 2); moi worker tim 1 ung vien
  (worker 1 luon la nuoc du doan chinh, cac worker con lai luan phien). Nuoc di that van dung Lazy SMP (min(4, so nhan - 1) luong).
- Log: `do sau 17/14s . So luong: 4 . diem +441` (thoi gian la thoi gian that da dung).
- Sua loi: doi che do khi AI dang nghi -> nuoc sau van chay che do cu (doAI ghi de lai aiDepth luc nghi xong).


## Cap nhat (v5) - ra soat cong nghe
- TT cap phat luc chay, can theo cache line 64 byte, prefetch o make-move; `setHashMB()` (Java chon 64MB neu RAM >= 3.5GB, nguoc lai 32MB).
- Luong ponder chay muc uu tien nice 8 (duoi giao dien, nhung chua den nguong 10 cua nhom nen Android).
- Tao luong that bai khong con lam sap (tu giam so luong). `setHashMB` tu choi khi dang tim kiem.
- Do tren may 1 nhan: TT 32->64MB: do sau 17->18 o 1/2 the (10s, 1 luong), toc do -3%. Prefetch+can hang: nhanh hon vai % (do nhieu).


## Cap nhat (v6)
- `pondRound`: kiem tra lai `gen` ngay sau `resetStop()` (ponderCancel den dung luc resetStop lam mat co dung => chay nhat 200ms thua). Co bai test lam cham resetStop: ban cu loi, ban moi dat.
- Quy tac du doan thoi gian cua ban 9_15 (`lastIt`): luong chinh khong bat dau do sau moi neu thoi gian da dung + 1.6 x do sau truoc > 90% CAP (chi khi CAP >= 1000ms). Bat/tat bang `KamiEngine.setPredict(boolean)`. Do tren may 1 nhan, 6 the x 3s: dung 2656ms thay vi 2976ms, do sau TB 14.8 thay vi 15.0.
- `CoTuongKami-MAINACTIVITY-9_15-NATIVE.java`: nen 9_15 (SMP JS/SAB lam du phong) + engine native lam duong chinh. Khi .so nap duoc, bo qua duong nap co co lap COOP/COEP.
