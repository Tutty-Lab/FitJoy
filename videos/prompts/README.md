# Video FitJoy — Hướng dẫn tạo bằng Google Flow (Veo)

Thư mục này chứa các **câu lệnh (prompt)** để tạo video bài tập hoạt hình cho FitJoy.
Mỗi dòng trong file `.txt` là **một prompt**. Dán cả file vào bảng điều khiển của tiện ích
Chrome **DaeyangFlow** — tiện ích sẽ tự gõ từng dòng vào Google Flow, chờ, rồi tải kết quả
về `Downloads/<thư-mục>/NNN_prompt.mp4` (NNN là số thứ tự dòng, bắt đầu từ `001`).

## Các file

| File | Nội dung | Số dòng |
|---|---|---|
| `base-exercise.txt` | Bài nền: dòng 1 **đứng** (→ `workout-sample.mp4`), dòng 2 **ngồi** (→ `workout-sample-seated.mp4`). Đã tạo xong. | 2 |
| `bonus-exercises.txt` | 66 bài bonus theo kế hoạch của khách (sheet „Vestibu · 90 Tagesfolgen“). Mỗi dòng nhúng nguyên văn hướng dẫn tiếng Đức của bài. | 66 |
| `bonus-map.tsv` | Dòng → ngày → id → tên bài. | 66 |

Lịch 90 ngày: 66 ngày có bài mới (không lặp), ngày 7, 14 … 84 chọn bài yêu thích, ngày 11, 18 … 88 vòng quay/trò chơi (không cần video). Tổng cộng 68 video (66 bonus + 2 bài nền).
