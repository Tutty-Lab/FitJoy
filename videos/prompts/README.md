# Video FitJoy — Hướng dẫn tạo bằng Google Flow (Veo)

Thư mục này chứa các **câu lệnh (prompt)** để tạo video bài tập hoạt hình cho FitJoy.
Mỗi dòng trong file `.txt` là **một prompt**. Dán cả file vào bảng điều khiển của tiện ích
Chrome **DaeyangFlow** — tiện ích sẽ tự gõ từng dòng vào Google Flow, chờ, rồi tải kết quả
về `Downloads/<thư-mục>/NNN_prompt.mp4` (NNN là số thứ tự dòng, bắt đầu từ `001`).

## Các file

| File | Nội dung | Số dòng |
|---|---|---|
| `base-exercise.txt` | Bài tập cơ bản (video tập chính, lặp 60 giây). 2 dòng: **đứng** (→ `workout-sample.mp4`) và **ngồi trên ghế** (→ `workout-sample-seated.mp4`). | 2 |
| `bonus-exercises.txt` | 30 bài tập bonus — đúng 30 bài thực sự xuất hiện trong chương trình 90 ngày, theo **thứ tự ngày đầu tiên** người dùng gặp bài đó. | 30 |

> **Lưu ý về con số 30:** File dữ liệu `vestibu-inhalte.json` có 74 bài bonus, nhưng chương
> trình 90 ngày chỉ dùng **30** bài (mỗi khối 3 ngày đổi một bài, 30 khối). Danh sách 30 bài
> dưới đây được tính đúng theo logic trong `src/data/program.ts`. Chỉ cần tạo video cho 30 bài này.

> **Spec nhân vật (đã chốt):** một **demonstrator trung tính** — không tuổi, sắc tộc hay cá tính; áo trơn sáng + quần tối; **cùng một phòng sáng + cùng một cái ghế** trong mọi clip. Khung **16:9**. Mỗi clip một động tác, **khung hình đầu đã ở tư thế bắt đầu** (app dùng làm ảnh poster), **không chữ/logo**, mắt mở, và khi có lúc đứng một chân thì một tay vịn lưng ghế.

## Thứ tự video `bonus-exercises.txt`

Số thứ tự dòng = tên file tải về. Cột "Ngày" là ngày đầu tiên bài xuất hiện.

| Dòng | Ngày | Danh mục | Tên bài (VI) | Tên bài (DE) |
|---|---|---|---|---|
| 001 | 1 | Vận động | Hai tay ở độ cao khác nhau | Hände auf unterschiedliche Höhen |
| 002 | 4 | Thư giãn | Bàn tay và hơi thở | Hände und Atmung |
| 003 | 7 | Thăng bằng | Đứng vững | Guter Stand |
| 004 | 10 | Cảm nhận | Mũi chân hướng vào trong | Fußspitze nach innen |
| 005 | 13 | Thư giãn | Nhìn xa – nhìn gần | Weit Nah Blick |
| 006 | 16 | Vận động | Bước hai bên một đường kẻ | Schritte neben eine Linie |
| 007 | 19 | Vận động | Bước chéo qua đường kẻ | Kreuz-Schritt über eine Linie |
| 008 | 22 | Vận động | Gót chân ra, gót chân vào | Fersen auseinander, Fersen zusammen |
| 009 | 25 | Vận động | Bước lớn và bước nhỏ | Große und kleine Schritte |
| 010 | 28 | Thăng bằng | Ngồi và trung tâm | Sitzen und Mitte |
| 011 | 31 | Cảm nhận | Đầu gối vào trong và ra ngoài | Knie nach innen und außen |
| 012 | 34 | Cảm nhận | Bước sang ngang | Seitenschritt |
| 013 | 37 | Cảm nhận | Đường cong rộng và mềm | Große sanfte Kurve |
| 014 | 40 | Cảm nhận | Cầu thang | Treppe |
| 015 | 43 | Thăng bằng | Khởi đầu chậm | Langsam starten |
| 016 | 46 | Cảm nhận | Tay ra sau lưng | Hand hinter den Rücken |
| 017 | 49 | Cảm nhận | Bước lùi | Schritte rückwärts |
| 018 | 52 | Cảm nhận | Đánh thức bàn chân | Füße aktivieren |
| 019 | 55 | Thư giãn | Đổi bước | Schritt Wechsel |
| 020 | 58 | Thăng bằng | Giờ cà phê | Kaffeepause |
| 021 | 61 | Cảm nhận | Đếm ngón tay | Finger zählen |
| 022 | 64 | Thăng bằng | Vững mà vẫn chuyển động | Stabil bewegt |
| 023 | 67 | Thăng bằng | Phải và trái | Rechts und links |
| 024 | 70 | Thư giãn | Xoa chậm cẳng tay | Langsames Reiben der Unterarme |
| 025 | 73 | Cảm nhận | Khuôn mặt | Gesicht |
| 026 | 76 | Thăng bằng | Bên không quen | Die ungewohnte Seite |
| 027 | 79 | Thư giãn | Chuyển động vai theo hơi thở | Schulterbewegung mit Ausatmen |
| 028 | 82 | Cảm nhận | Gót và ức bàn chân | Ferse und Ballen |
| 029 | 85 | Cảm nhận | Lồng ngực và khung chậu | Brustkorb und Becken |
| 030 | 88 | Thư giãn | Rời mắt khỏi màn hình | Bildschirm Blick |

## Video cuối cùng để ở đâu

Chép các file `.mp4` đã chọn vào thư mục **`public/videos/`** của dự án.

- **Bài tập cơ bản:** chọn 1 trong 3 clip từ `base-exercise.txt`, đổi tên thành
  **`workout-sample.mp4`** rồi đặt vào `public/videos/workout-sample.mp4`
  (đây là đường dẫn app đang dùng — xem `baseExercise.video` trong `src/data/program.ts`).
- **Bài bonus:** hiện app chưa gắn video cho bài bonus. Cứ giữ 30 clip trong `public/videos/`
  với tên dễ hiểu (ví dụ `bonus-001-hai-tay.mp4` … `bonus-030-roi-mat.mp4`) để sau này gắn vào.

## Mẹo khi tạo

- Mỗi prompt đã yêu cầu: **lặp liền mạch** (tư thế đầu/cuối giống hệt nhau), **không có chữ trên
  video** (app sẽ tự chèn đồng hồ đếm ngược + câu khẳng định), khung hình **16:9 ngang**, một
  nhân vật người lớn tuổi thân thiện, nền ấm tông teal/mint của FitJoy.
- Nếu một clip bị chữ/subtitle cháy vào hình, hãy tạo lại — phần video phải sạch.
- Giữ **cùng một nhân vật** cho cả bộ để các video trông đồng nhất.
