# Kami – chỉnh trọng số hàm đánh giá bằng tự đấu (SPSA)

Máy tự đấu hàng nghìn ván nhanh giữa 2 bản trọng số hơi khác nhau, rồi nghiêng dần trọng số về phía bản thắng nhiều hơn.
Chỉnh **21 hệ số nhân** (đều bắt đầu ở 1.0 = bản hiện tại): giá trị xe/mã/pháo/tốt/sĩ/tượng, tầm quan trọng của độ linh hoạt (mobility),
xe/pháo đối mặt vua, mã bị chẹt, cặp sĩ-tượng, tốt qua sông, nước đi trước, v.v. (tên đầy đủ trong `tune.py`, biến `NAMES`).

Ở chế độ thường (không có file `tuned_params.h`), `engine.cpp` trong gói này **cho kết quả y hệt bản cũ** (đã kiểm 33 vị trí khớp từng nút).

## Cách chạy trên GitHub (repo đã có sẵn file khác cũng được)
1. Trong repo của bạn, tạo thư mục **`kami-tune`** và upload vào đó **toàn bộ file của gói này** (engine.cpp, engine.h, tables.inc, tgame.cpp, tune.py, apply_params.py, README.md). Thư mục này độc lập, không đụng file khác trong repo.
2. Upload file **`tune.yml`** (gửi kèm riêng) vào **`.github/workflows/tune.yml` ở gốc repo** (không phải trong `kami-tune`; GitHub chỉ nhận workflow ở gốc). Nếu repo đã có thư mục `.github/workflows` (ví dụ file build `.so`) thì cứ thêm `tune.yml` vào đó, không ảnh hưởng file cũ.
3. Vào tab **Actions** → chọn **"Chinh trong so Kami"** → **Run workflow**, để mặc định (5 giờ, 50 ms/nước) rồi bấm chạy.
4. Chờ khoảng 5,5 giờ (tắt máy cũng được). Xong thì mở lần chạy đó → phần **Summary** có dòng kết quả kiểm chứng, ví dụ
   `Ban goc 60 - hoa 90 - ban da chinh 50 | ... Elo(chinh - goc) = +12`.
5. Kéo xuống **Artifacts** → tải `ket-qua-chinh` gồm: `params_best.json`, `tuned_params.h`, `validate_result.txt`.
Repo public chạy 4 nhân và không tính phút; repo private chỉ 2 nhân và có giới hạn phút/tháng.

## Khi nào dùng kết quả
- Chỉ dùng nếu **Elo (chỉnh − gốc) dương rõ** (từ khoảng +20 trở lên với 200 ván; sai số cỡ ±30 nên số nhỏ là chưa chắc).
- Âm hoặc gần 0: bỏ, giữ bản cũ. Có thể chạy lại, hoặc chạy tiếp từ kết quả cũ: tải `params_best.json` vào thư mục rồi sửa dòng lệnh trong `tune.yml` thành `... --start params_best.json`.

## Đưa vào app
1. Trong repo `kami-engine` (repo build ra `.so`), thay `engine.cpp`, `engine.h` bằng 2 file trong gói này (hành vi mặc định không đổi).
2. Đặt file `tuned_params.h` **cạnh `engine.cpp`**. Chỉ cần vậy: `engine.cpp` tự nhận và dùng trọng số mới, không phải sửa CMake.
3. Build `.so` như bình thường, thay vào app. Muốn quay về bản cũ: xóa `tuned_params.h` rồi build lại.

## Chạy thử trên máy tính/Termux (tùy chọn)
```
python3 tune.py run --hours 1 --ms 50        # chỉnh 1 giờ, lưu params_best.json
python3 tune.py validate --games 100 --ms 100 # đấu bản gốc vs bản đã chỉnh
python3 apply_params.py params_best.json       # tạo tuned_params.h
```
Cần `g++` và Python 3. Máy càng nhiều nhân càng nhanh (tự dùng hết các nhân).

## Lưu ý
- Thời gian 50 ms/nước nông hơn khi chơi thật; vì vậy hệ số chỉ nên thay đổi vừa phải (đã giới hạn trong khoảng 0.4–2.2 lần).
- Sau chỉnh, bản JS dự phòng không nhận trọng số mới (chỉ engine C++ dùng), nên hai bản sẽ chơi hơi khác nhau.
