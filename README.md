# Bùi Phong Đẹp Trai

Web ôn tập cá nhân bằng React, TypeScript và Vite. GitHub Pages tự cập nhật sau khi đẩy nhánh `main`.

## Mục TA3

Mở `?mon=ta3` để vào thẳng Tiếng Anh 3.

- **Nhớ đáp án:** 63 câu gõ tiếng Anh từ gợi ý tiếng Việt, dựa trên ảnh/ghi chú của người học.
- **True / False:** 111 mệnh đề từ tài liệu, trong đó 14 mệnh đề đã đối chiếu với âm thanh Unit 7.
- **Ngữ pháp:** 48 câu luyện và 24 mục tra nhanh, bao quát 12 Unit Speakout Pre-intermediate, 2nd edition.
- Mỗi lượt 10, 20 hoặc toàn bộ câu đang chọn; ưu tiên câu sai và chưa học.
- Sau mỗi câu có đáp án, lý do và cấu trúc liên quan. Có thể ôn riêng các câu sai của lượt vừa làm.
- Tiến độ lưu trong trình duyệt, dùng chung cơ chế lưu của cổng môn học. Không đồng bộ giữa thiết bị.
- Sổ cấu trúc có bản PDF 4 trang để tải.

Các câu ghi nhớ được biên soạn lại, không phải bản chép đề nghe gốc. Nhãn “Theo tài liệu” chỉ xác nhận khớp đáp án đã lưu. Hai mục thiếu nội dung chỉ hiện trong phần tra cứu.

Đã sửa ghi chú Jessica: mệnh đề nói **26 hiệu sách** phải là **False**, vì `048 Unit 7 Rec 1.mp3`, khoảng `01:34–01:37`, nói **khoảng 16**. Các đáp án chưa có đúng âm thanh vẫn được phân biệt rõ. Web không chứa bản ghi âm hay bản Word gốc.

## Chạy và kiểm tra

```sh
npm ci
npm run dev
npm run test:ta3
npm run build
```

Nguồn dữ liệu TA3: `src/data/ta3.json`. Giao diện và logic luyện: `src/features/ta3/`. Bộ kiểm tra tập trung vào cách chấm giờ/số tiền/cách viết tương đương, lọc câu có âm thanh, không chấm mục bị thiếu, sửa lỗi 16/26 và chọn lượt ôn sai.

## Quy tắc giao diện TA3

Giữ màu xanh, kiểu chữ và chế độ sáng/tối của cổng môn học. Trên màn hình nhỏ, ba môn dùng nhãn ngắn để cùng hiện; nội dung học nằm một cột, các nút trả lời có vùng bấm tối thiểu 44 px. Hiện đáp án sau khi trả lời hoặc chọn “Chưa nhớ”, đồng thời dùng chữ để phân biệt đúng/sai.
