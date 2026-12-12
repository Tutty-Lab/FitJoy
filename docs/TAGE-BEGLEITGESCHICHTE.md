# Tài liệu: File "Vestibu 90 Tage Begleitgeschichte"

File khách gửi (Excel) chứa **câu chuyện đồng hành 90 ngày** cho chương trình Vestibu.
Đây là tài liệu nội dung (tiếng Đức) do khách soạn, dùng làm nguồn cho một phần dữ liệu của app.

---

## 1. File là gì

- Tên: `Vestibu_90_Tage_Begleitgeschichte*.xlsx`
- Tên tiếng Đức đầy đủ: **"Schatzsuche – Momente sammeln"** (Cuộc săn tìm – góp nhặt khoảnh khắc).
- Nội dung: mỗi ngày (1–90) một đoạn truyện ngắn đọc **sau bài tập**, kèm câu khẳng định (affirmation) và bài bonus tự chọn.
- Ngôn ngữ trong file: **chỉ tiếng Đức**. Bản tiếng Việt do mình dịch riêng khi cần (app hiển thị tiếng Việt cho người dùng).
- Khi tên file ghi kèm số ngày (vd *"Tage 7 u 11"*) → đó là **những ngày khách vừa sửa**; phần còn lại trong file thường giống bản cũ.

## 2. Cấu trúc file (1 sheet, 90 dòng + 1 dòng tiêu đề)

| Cột | Tiêu đề (DE) | Ý nghĩa |
|-----|--------------|---------|
| A | `Tag` | Số ngày (1–90) |
| B | `Phase` | Giai đoạn (vd "Ankommen und bemerken") |
| C | `Schatzsuche – Momente sammeln – Tagesgeschichte` | **Đoạn truyện của ngày** |
| D | `Affirmation` | Câu khẳng định đọc khi tập |
| E | `Freiwillige Bonusübung` | Nhãn bài bonus tự chọn (vd "Lieblingsübung", "Glücksrad oder Spiel") |

## 3. File này map vào dữ liệu nào trong app

| Cột Excel | File trong repo | Trường | App dùng khi |
|-----------|-----------------|--------|--------------|
| C `Tagesgeschichte` | [src/data/storyDays.de.json](../src/data/storyDays.de.json) | `story` | Nguồn truyện đồng hành (tiếng Đức) |
| B `Phase` | `storyDays.de.json` | `phase` | `phaseTitle()` (DE + map VN sẵn) |
| D `Affirmation` (DE) | `storyDays.de.json` | `affirmation` | `affirmationFor()` khi **lang = de** |
| D `Affirmation` (VN) | [src/data/vestibu-inhalte.vi.json](../src/data/vestibu-inhalte.vi.json) | `affirmation` | `affirmationFor()` khi **lang = vi** (mình tự dịch) |
| E `Bonusübung` | *(chưa map)* | — | Nhãn chung, không phải bài cụ thể nên hiện chưa lưu |

> Lưu ý quan trọng: **câu chuyện đồng hành này KHÁC với cốt truyện trong app.**
> Cốt truyện người dùng thấy trên bản đồ / màn tập là "hành trình bến cảng" trong
> [src/data/story.ts](../src/data/story.ts) (song ngữ Đức–Việt), độc lập với file Begleitgeschichte.
> File Begleitgeschichte cấp **affirmation**, **phase** và **truyện đầy đủ trong nhật ký**: tiếng Đức ở `storyDays.de.json`, tiếng Việt ở `storyDays.vi.json` (`days[ngày-1]`), đọc qua `dayStoryText()`. Khi đổi truyện phải sửa cả hai file.

`affirmationFor()` ([src/data/program.ts](../src/data/program.ts)):
- `lang = de` → lấy `storyDays.de.json → affirmation`
- `lang = vi` → lấy `vestibu-inhalte.vi.json → affirmation`
- không có → câu mặc định ("Tôi đứng vững…")

## 4. Quy trình cập nhật khi khách gửi file mới

1. Mở file, xác định ngày nào đổi (theo tên file hoặc so sánh).
2. Đọc chính xác nội dung bằng `openpyxl` (đừng gõ tay – tránh sai dấu tiếng Đức).
3. Ghi `story` + `affirmation` vào `storyDays.de.json` cho đúng ngày.
   - **Giữ nguyên định dạng file**: `storyDays.de.json` dùng indent = 1 space, xuống dòng LF.
4. Dịch affirmation sang tiếng Việt, ghi vào `vestibu-inhalte.vi.json`.
   - File này dùng indent = 1 space, **xuống dòng CRLF** – phải giữ đúng, nếu không cả file sẽ bị coi là thay đổi.
5. `npx tsc --noEmit` kiểm tra, rồi commit từng file cụ thể (không `git add -A`).

Mẹo đọc nhanh nội dung một ngày:
```powershell
python -c "import openpyxl,json; wb=openpyxl.load_workbook(r'DUONG_DAN.xlsx',data_only=True); ws=wb.worksheets[0]; rows={r[0]:r for r in ws.iter_rows(values_only=True) if isinstance(r[0],int)}; print(json.dumps({'phase':rows[7][1],'story':rows[7][2],'aff':rows[7][3],'bonus':rows[7][4]},ensure_ascii=False,indent=2))"
```

## 5. Thay đổi gần nhất (ngày 7 & 11)

File khách: `Vestibu_90_Tage_Begleitgeschichte Tage 7 u 11.xlsx`

| Ngày | Truyện mới (tóm tắt) | Affirmation DE | Affirmation VN (đã dịch) | Bonus (nhãn) |
|------|----------------------|----------------|--------------------------|--------------|
| 7 | Vestibu chỉnh chậu hoa trước nhà, bóp đất để cảm nhận lực sâu (Tiefendruck) | "Ich bin dankbar für einen kleinen guten Moment." | "Tôi biết ơn vì một khoảnh khắc nhỏ tốt lành." | Lieblingsübung |
| 11 | Vestibu đưa chìa khóa vào ổ, tinh chỉnh bằng mắt + xúc giác + cảm nhận sâu | "Ich bin dankbar für einen guten Augenblick" | "Tôi biết ơn vì một khoảnh khắc tốt lành." | Glücksrad oder Spiel |

Đã commit + push lên `main`.

## 6. Việc còn tồn (để sau)

- **Ảnh (assets)** cho ngày 7 & 11 chưa làm lại theo truyện mới — khách dặn để sau.
- **Cột Bonusübung** ("Lieblingsübung" / "Glücksrad oder Spiel") chưa được map vào hệ thống bonus của app (hiện bonus chạy theo danh sách riêng). Nếu khách muốn các nhãn này tác động tới bài bonus thì cần thống nhất cách map.
