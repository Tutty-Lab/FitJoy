# Kế hoạch hiển thị Home theo truyện 90 ngày

Trạng thái (14.12.2026): chữ truyện, câu mời trên Home và bản đồ đã làm xong cho cả 90 ngày. Tranh riêng theo kiểu nhân vật đã chốt: đủ cả 90 ngày.
Nguồn: `Vestibu_90_Tage_Begleitgeschichte Tage 7 u 11 (1).xlsx`, sheet "Vestibu · 90 Tagesfolgen" (lưu lần cuối 29.11.2026).

## 1. Tình trạng

| Việc | Trạng thái |
|---|---|
| Truyện tiếng Đức khớp Excel | Xong. 22 ngày từng là truyện cũ và 21 câu khẳng định khác Excel đã nhập lại (`storyDays.de.json`) |
| Truyện tiếng Việt | Xong đủ 90 ngày (`storyDays.vi.json`), nhật ký đọc thẳng từ đây. 90 câu khẳng định đã dịch. Cần người đọc duyệt lại câu chữ |
| Câu mời trên Home | Xong 90 câu Đức–Việt (`homeInvite.ts`) |
| Nền Home | Xong. Đủ 90 ngày có cảnh riêng (`home/days/day1–90.webp`) |
| Tranh nhật ký | Xong. Đủ 90 ngày dùng cùng tranh với Home |
| "Mình làm được!" | Tim bay lên trên ảnh của ngày. Bỏ video chống cằm; video mới làm sau |
| Bản đồ | Chấm ngày đi theo ba vùng của truyện, có tên địa danh |

## 2. Phong cách và nhân vật

Đã chốt 13.12.2026 (mẫu chuẩn: cảnh ngày 2). Phim hoạt hình 2D: viền nâu đậm, da cam tươi, đổ bóng mềm. Lông mày xếch, cười nhếch tự tin, má chỉ hồng rất nhẹ. Đầu có bốn vòng hở (trên, giữa nhỏ, trái, phải) và một xoắn ốc kín bên phải; không thêm vòng, không có tai. Áo trắng, quần yếm xanh đậm, cúc đồng. Trong nhà: tường xanh cổ vịt, đồ gỗ ấm. Bản đồ vẫn là 3D.

Khung hình: đỉnh đầu ở khoảng 33% chiều cao, chân hoặc khuỷu tay ở khoảng 78%. Cao hơn sẽ bị khung câu mời che.

## 3. Home mỗi ngày

| Thành phần | Trước | Thiết kế |
|---|---|---|
| Nền | Trước đây 1 ảnh chung | 1 ảnh dọc riêng cho mỗi ngày, Vestibu đang làm đúng việc trong truyện |
| Tiêu đề | Tên ngày | Giữ |
| Câu mời | Trước đây 1 câu chung | 1 câu ngắn riêng từng ngày, chỉ gợi mở vì truyện đọc sau bài tập. Ngày 17: "Xoay quai tách một chút. Điều gì vẫn ở yên?" Không mời nhắm mắt hay đứng một chân, vì người dùng dễ mất thăng bằng |
| Sau khi tập đủ 3 lượt | Đổi câu chữ | Hiện thêm mẩu giấy Vestibu vừa ghi, chạm vào mở nhật ký ngày đó |
| "Mình làm được!" | Video chống cằm | Tim bay lên trên ảnh của ngày, không cần 90 video |

Bố cục ảnh: 9:16 (720×1280). Vestibu ở giữa, phần trên và dưới để trống cho tiêu đề và nút. Tay và đồ vật trong truyện phải nhìn rõ, không bị nút che. App tải trước ảnh hôm nay và ngày mai.

### Các bối cảnh

| Bối cảnh | Số ngày | Ngày |
|---|---|---|
| bếp | 15 | 1, 3, 9, 15, 19, 20, 26, 27, 29, 51, 52, 69, 83, 85, 90 |
| bàn bếp | 15 | 2, 5, 10, 17, 24, 28, 41, 43, 55, 57, 61, 77, 78, 84, 89 |
| phòng khách | 11 | 4, 16, 23, 32, 40, 59, 62, 68, 81, 82, 86 |
| hành lang | 11 | 6, 8, 13, 30, 31, 38, 44, 47, 50, 79, 87 |
| suối, rừng | 6 | 14, 42, 46, 49, 53, 56 |
| cửa nhà | 5 | 11, 65, 66, 72, 73 |
| cửa sổ | 5 | 12, 21, 22, 58, 76 |
| cầu thang | 5 | 64, 67, 71, 74, 75 |
| bàn làm việc | 4 | 39, 45, 48, 80 |
| vỉa hè | 3 | 33, 37, 54 |
| bờ biển | 3 | 60, 63, 70 |
| trước nhà | 1 | 7 |
| vườn | 1 | 18 |
| bến cảng | 1 | 25 |
| trạm xe buýt | 1 | 34 |
| ban công | 1 | 35 |
| công viên | 1 | 36 |
| hải đăng | 1 | 88 |

Cùng một bối cảnh thì giữ đồ đạc giống nhau, chỉ đổi góc nhìn, ánh sáng và hành động, để nhà của Vestibu luôn là một ngôi nhà.

## 4. Bản đồ

90 ngày chia ba chặng, mỗi chặng 30 chấm cách đều nhau:

| Vùng | Đường đi | Tên địa danh |
|---|---|---|
| Nhà và bến cảng (1–30) | Dọc bờ phía nam | Nhà Vestibu (1), Bến cảng; khi phóng to: Cầu gỗ (14), Biển chỉ đường (18) |
| Phố và rừng (31–60) | Vòng trong đảo, kết thúc ở khu rừng phía tây | Khu rừng; khi phóng to: Trạm xe buýt (34), Đá kê bước (42), Con suối (46), Điểm ngắm hải đăng (60) |
| Bờ biển và hải đăng (61–90) | Dọc bờ tây và bắc tới hải đăng | Bờ biển (70), Hải đăng (90) |

Đánh dấu và liên kết:

- Biển địa danh có ảnh của ngày gần nhất đã tập ở đó, nơi chưa tới thì ảnh xám. Chạm vào biển sẽ hiện các ngày xảy ra ở nơi đó.
- Số ngày hiện trên đường đi: cột mốc 10, 20… luôn hiện, các ngày khác hiện khi phóng to. Xanh là đã xong, vàng là hôm nay, cam là ngày đang xem.
- Thẻ ở đáy cho biết ngày, tiêu đề, nơi chốn và nút Nhật ký / Tập. Nhật ký có dòng "Xem trên bản đồ" mở `/map?day=<số>`.
- Nơi chốn của từng ngày nằm trong `DAY_SPOTS` ở `src/data/mapPlaces.ts`, phải khớp bảng ở mục 7.

Còn thiếu:

- Cầu gỗ, trạm xe buýt, suối và đá kê bước mới có tên, chưa có mô hình 3D.
- Bến cảng nằm phía tây nam, còn chấm ngày 25 (bến thuyền) ở bờ đông.
- Ngày 90 truyện về lại nhà, trên bản đồ kết thúc ở hải đăng.

## 5. Nhật ký

- Mỗi ngày dùng cùng cảnh với Home, cắt vuông ở giữa. Muốn đổi tranh thì thay file `public/home/days/day<số>.webp`.
- Chữ tiếng Đức, tiếng Việt, tiêu đề và tranh phải cùng một truyện.

## 6. Thứ tự tiếp theo

1. Duyệt phần chữ tiếng Việt.
2. (Đã xong) Tranh riêng cho đủ 90 ngày.
3. Thêm mô hình cho các địa danh còn thiếu trên bản đồ.
4. Video "Mình làm được!" theo phong cách mới.

Chi phí vẽ: 433 credit một ảnh (đã hết suất giảm 50%), dùng khi cần vẽ lại một ngày.

## 7. Bảng 90 ngày

| Ngày | Tiêu đề | Bối cảnh | Vestibu làm gì |
|---|---|---|---|
| 1 | Phát hiện đầu tiên | bếp | Đứng chờ ấm nước sôi, dồn trọng tâm sang một chân |
| 2 | Cảm nhận áp lực | bàn bếp | Ngồi chống cằm bằng hai tay (ngày DUY NHẤT chống cằm) |
| 3 | Ánh nhìn | bếp | Quay đầu về phía ấm nước vừa kêu tách, tay cầm giấy đi chợ |
| 4 | Nhận ra sau đó | phòng khách | Kẹp điện thoại giữa tai và vai, tay tìm bút |
| 5 | Bạn ngồi thế nào | bàn bếp | Ngồi mép trước ghế, hai tay đặt lên đùi |
| 6 | Đã nghe thấy | hành lang | Ghé tai vào cửa, dưới chân có tờ quảng cáo |
| 7 | Lực sâu | trước nhà | Xoay chậu hoa, tay bóp nắm đất |
| 8 | Ngón tay tự biết | hành lang | Thò tay vào túi áo khoác tìm chìa khoá |
| 9 | Phải và trái | bếp | Đứng giữa bồn rửa và ngăn kéo, quay người lại |
| 10 | Đã ghi lại | bàn bếp | Viết "sữa" lên giấy đi chợ |
| 11 | Cú xoay tinh tế | cửa nhà | Đưa chìa vào ổ, bóng chìa to trên cửa gỗ |
| 12 | Một điểm cố định | cửa sổ | Ngẩng khỏi tờ giấy, nhìn cửa sổ nhà đối diện |
| 13 | Mặt sàn lên tiếng | hành lang | Cởi giày, một chân chạm mép thảm |
| 14 | Giữ và làm | suối, rừng | Đứng trên cầu gỗ nhìn dòng nước, nhớ tới lọ vặn nắp |
| 15 | Tĩnh trong động | bếp | Đặt ly nước xuống, nhìn mặt nước còn sóng sánh |
| 16 | Một lát để nghĩ | phòng khách | Nghe điện thoại, vai nhô cao, lịch mở bên cạnh |
| 17 | Cái gì ở yên | bàn bếp | Xoay quai tách về phía người khác |
| 18 | Cánh tay mách bảo | vườn | Vẽ mũi tên lên cột chỉ đường, cánh tay duỗi gần hết |
| 19 | Khi âm thanh lắng xuống | bếp | Đặt ly xuống, nghiêng đầu nghe tiếng ngân tắt dần |
| 20 | Chọn thế đứng | bếp | Đứng trước tủ bếp, với tới hai ngăn |
| 21 | Nghe và cảm | cửa sổ | Ngân nga, xếp các mẩu giấy, ngoài kia là bến cảng |
| 22 | Cặp đầu tiên | cửa sổ | Nhìn cái cây, dưới đường có xe đạp chạy qua |
| 23 | Một lúc ngồi nghỉ | phòng khách | Ngồi ghế, vuốt nếp gấp ống quần |
| 24 | Chú ý ở đâu | bàn bếp | Ôm tách nóng, điện thoại sáng màn hình để yên |
| 25 | Gần và xa | bến cảng | Nghiêng đầu nhìn con thuyền sau chậu hoa |
| 26 | Nhỏ cũng được | bếp | Rửa trái cây, vẩy nước khỏi tay |
| 27 | Đúng thời điểm | bếp | Hai tay đón chiếc bát được đưa tới |
| 28 | Chỉ vì một con dấu | bàn bếp | Cúi người đóng dấu lên giấy |
| 29 | Bước sang bên | bếp | Bước sang bên cho ngăn kéo mở ra |
| 30 | Ba mẩu cho ngày mai | hành lang | Cởi áo khoác, khuỷu tay ra sau |
| 31 | Không chỉ bàn chân | hành lang | Xỏ giày ở cửa |
| 32 | Sàn làm điểm neo | phòng khách | Lún trong nệm ngồi, hai chân bám sàn để ngồi thẳng lại |
| 33 | Vòng qua vũng nước | vỉa hè | Bước vòng qua vũng nước |
| 34 | Nhường chỗ | trạm xe buýt | Ngồi ghế chờ, khép gối nhường chỗ |
| 35 | Nhẹ như lông hay nặng | ban công | Kẹp chiếc lông vũ giữa hai ngón, chim đậu trên lan can |
| 36 | Đứng lên theo thứ tự | công viên | Đứng dậy khỏi ghế băng |
| 37 | Chỉ mình ánh nhìn? | vỉa hè | Đi vòng qua chiếc xe đạp dựng bên đường |
| 38 | Có và không trọng lượng | hành lang | Đặt túi đi chợ xuống, đứng thẳng lên |
| 39 | Một điểm neo | bàn làm việc | Vẽ vòng tròn dưới ngọn đèn, cẳng tay tì lên bàn |
| 40 | Yên mà vẫn động | phòng khách | Đứng yên, một tay đặt lên ngực |
| 41 | Ngón cái nào trên | bàn bếp | Đan hai bàn tay, nhìn ngón cái nào ở trên |
| 42 | Viên đá đầu tiên | suối, rừng | Đặt chân thử lên viên đá bước đầu tiên qua suối |
| 43 | Giữ và đẩy | bàn bếp | Một tay giữ ly, tay kia đẩy đĩa |
| 44 | Âm thanh khớp | hành lang | Nhìn về phía bếp, cái thìa rơi khỏi đĩa |
| 45 | Cùng một tiếp xúc | bàn làm việc | Kéo ghế vào, đặt chân dưới bàn |
| 46 | Mắt tự bù trừ | suối, rừng | Nghiêng đầu tránh chiếc lá, mắt vẫn nhìn cành cây bên kia bờ |
| 47 | Một cú xoay nhỏ | hành lang | Xoay người lấy áo trên móc |
| 48 | Dẫn và nhường | bàn làm việc | Lăn cây bút giữa hai bàn tay |
| 49 | Không cần nhìn | suối, rừng | Ngồi trên đá, thò tay vào túi da tìm mẩu giấy mà không nhìn |
| 50 | Đi chậm hơn | hành lang | Đi chậm ngang một cánh cửa đang có tiếng nói |
| 51 | Sau khi xoay | bếp | Xoay người, mắt dừng ở khung cửa |
| 52 | Chung nhau một thoáng | bếp | Chuyển đĩa từ tay này sang tay kia |
| 53 | Một bước ra trước | suối, rừng | Bước một chân ra trước, nhấc chiếc bát bên con nai |
| 54 | Trên khoảng hẹp hơn | vỉa hè | Né sang bên khi có người bước ra cửa |
| 55 | Mặt ghế biết | bàn bếp | Ngồi, dịch người về giữa mặt ghế |
| 56 | Nghe trong bóng tối | suối, rừng | Đêm: cầm đốm sáng, xoay về phía tiếng sột soạt cạnh gốc cây |
| 57 | Mặt bàn | bàn bếp | Đặt hai tay lên mặt bàn |
| 58 | Dòng của riêng bạn | cửa sổ | Nhìn từ cửa sổ về tờ giấy đi chợ |
| 59 | Hai bản báo cáo | phòng khách | Chắp hai tay sau lưng |
| 60 | Bản đồ và hướng nhìn | bờ biển | Xoay tấm bản đồ cho khớp hướng hải đăng |
| 61 | Phát hiện của chính bạn | bàn bếp | Đứng dậy khỏi bàn |
| 62 | Chỗ chậm lại | phòng khách | Nghe điện thoại, tay vẽ vòng xoắn trong không khí |
| 63 | Cánh tay đỡ cùng | bờ biển | Tựa tay lên lan can gỗ của lối ven biển, nhìn ra xa |
| 64 | Mép bậc và cái chạm | cầu thang | Đặt một chân lên bậc đầu tiên |
| 65 | Nắm và buông | cửa nhà | Mở bàn tay, chìa khoá nằm trong lòng tay |
| 66 | Liếc ra sau | cửa nhà | Nhìn ra sau rồi lùi một bước để mở cửa |
| 67 | Bậc cao hơn | cầu thang | Nhấc chân cao hơn lên bậc cao |
| 68 | Nhìn đi rồi về | phòng khách | Nhìn từ điện thoại lên đồng hồ treo tường |
| 69 | Đếm ngón tay | bếp | Cất đồ, đếm bằng ngón tay |
| 70 | Khi chuyển động dừng | bờ biển | Dừng lại ở cửa mở, ngoài kia là biển |
| 71 | Mép bậc và chỗ vịn | cầu thang | Mũi chân chạm mép bậc, tay vịn lan can |
| 72 | Trước khi bước | cửa nhà | Nhìn phải nhìn trái trước khi ra vỉa hè |
| 73 | Đung đưa kèm tay | cửa nhà | Duỗi một tay giữ cửa mở |
| 74 | Lên một bậc | cầu thang | Bước lên một bậc để với tới chiếc đèn lồng |
| 75 | Trả lời khi lên tới | cầu thang | Đứng ở đầu cầu thang, quay lại trả lời |
| 76 | Vòng cung bên cửa sổ | cửa sổ | Mắt dõi con ruồi bay vòng cung bên cửa sổ bếp |
| 77 | Một bức tranh trọn vẹn | bàn bếp | Vẽ bàn chân và cánh tay gập vào sổ sưu tầm |
| 78 | Tay không thuận | bàn bếp | Lấy tách bằng tay không thuận |
| 79 | Hướng hay xao nhãng | hành lang | Đi dọc đường ron gạch, điện thoại reo phía xa |
| 80 | Rời màn hình | bàn làm việc | Ngả lưng khỏi màn hình, nhìn ra xa |
| 81 | Hai tay bên bức tranh | phòng khách | Hai tay chỉnh bức tranh bến cảng bị lệch trên tường |
| 82 | Chỉ cần hướng | phòng khách | Ngồi yên, nghiêng đầu nghe tiếng ngoài cầu thang |
| 83 | Thứ tự nào cũng được | bếp | Dọn tách, thìa, ly, đĩa; đặt ly xuống trước |
| 84 | Mục tiêu khi đang đi | bàn bếp | Lật sổ sưu tầm, qua cửa sổ thấy hải đăng |
| 85 | Tay giữ, chân chỉnh | bếp | Cầm ly thẳng, xoay người về bồn rửa |
| 86 | Ở yên hay nhích | phòng khách | Ngồi sofa, tay đặt lên vai đối diện |
| 87 | Một chi tiết mới | hành lang | Nhấc gối phải, tay trái phủi bụi vải |
| 88 | Cơn gió và một bước | hải đăng | Trên đỉnh hải đăng, gió giật lá cờ, một chân bước ra giữ thăng bằng |
| 89 | Câu hỏi trở lại | bàn bếp | Ngồi xoay người về phía cửa |
| 90 | Thăng bằng | bếp | Dồn trọng tâm như ngày 1, tay cầm mẩu giấy "Thăng bằng" |
