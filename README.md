# Doheogo 🐷

Web học tiếng Trung cho người mới bắt đầu, cùng heo hồng. Bài ngắn mở khóa dần, nghe trước, viết chữ có gợi ý.

## Có gì trong web

- **Lộ trình 8 chương, 22 bài** (khoảng HSK 1): thanh điệu, chào hỏi, làm quen, số đếm, gia đình, ăn uống, thời gian, sở thích. 126 từ, 30 câu mẫu, có chữ Hán, pinyin và nghĩa tiếng Việt. Cuối mỗi chương có bài ôn "lì xì".
- **Kiểu bài tập**: chọn nghĩa, chọn chữ, nghe và chọn, chọn thanh điệu đúng, nối cặp, xếp câu, đoán số, gõ pinyin (mặc định tắt, bật trong mục Tôi).
- **Chuỗi ngày, điểm, tim**: sai một câu mất một tim, 30 phút hồi một tim, ôn tập không mất tim và được thưởng một tim.
- **Ôn tập thông minh**: mỗi từ được hẹn ôn lại sau 10 phút, 1 ngày, 3 ngày, 1 tuần, 16 ngày. Sai thì quay về đầu.
- **Nghe rảnh tay**: heo đọc từng từ, từng câu hai lần, tự chuyển.
- **Bảng viết**: nhìn nghĩa, viết chữ Hán bằng ngón tay hoặc bút, heo chấm từng nét. Gợi ý tăng dần: tô sáng nét kế tiếp, hiện chữ mờ, xem viết mẫu.
- **Sổ tay**: cách học cho người lười, bốn thanh, biến điệu, âm khó với người Việt, mẹo ngữ pháp, tra từ.

Tiến độ lưu trong trình duyệt của máy đang dùng (localStorage).

## Giọng đọc

Web dùng giọng đọc có sẵn của máy (Web Speech API, tiếng Trung phổ thông zh-CN). iPad và iPhone thường có sẵn. Nếu máy không có, web báo và tạm bỏ các câu nghe. Trên iPad hoặc iPhone: Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Trung.

## Chạy thử

Mở `index.html` bằng trình duyệt là chạy, không cần cài gì.

## Ghim ra màn hình chính iPad có hình con heo

1. Bật GitHub Pages: Settings → Pages → Branch `main`, thư mục `/ (root)` → Save. Trên tài khoản GitHub miễn phí, Pages chỉ chạy với repo công khai.
2. Mở địa chỉ Pages (dạng `https://<tên>.github.io/Doheogo/`) bằng Safari trên iPad.
3. Bấm nút Chia sẻ → Thêm vào MH chính. Icon heo lấy từ `apple-touch-icon.png`.

## Sửa nội dung

Mọi bài học nằm trong `data.js`. Một bài:

```js
{ t: 'Tên bài',
  w: [['你好', 'nǐ hǎo', 'xin chào'], ['老师', 'lǎo-shī', 'thầy cô giáo']],
  s: [{ z: '我很好。', p: 'Wǒ hěn hǎo.', v: 'Tôi rất khỏe.', k: ['我', '很', '好'] }] }
```

- Pinyin: dấu `-` nối các âm tiết trong một từ, dấu cách tách từ.
- `k`: các mảnh để xếp câu. Viết `'一|yí'` khi cách đọc trong câu khác cách đọc riêng.
- Thêm chữ mới thì chạy lại bước tạo `strokes.js` (lấy nét chữ từ gói `hanzi-writer-data`) để bảng viết có chữ đó.
- Sửa file xong thì đổi số phiên bản trong `sw.js` để máy đã ghim web tải bản mới.

## Giấy phép của phần dùng lại

- `hanzi-writer.min.js`: [Hanzi Writer](https://github.com/chanind/hanzi-writer) 3.7.2, giấy phép MIT (`licenses/hanzi-writer-MIT.txt`).
- `strokes.js`: dữ liệu nét chữ từ [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) 2.0.1, gốc từ dự án Make Me A Hanzi và phông chữ của Arphic Technology, giấy phép Arphic Public License (`licenses/ARPHICPL.TXT`).
- Heo, giao diện và nội dung bài học là của Doheogo.
