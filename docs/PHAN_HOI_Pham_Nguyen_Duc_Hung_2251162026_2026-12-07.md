GVHD: ThS. Tạ Chí Hiếu · Phản hồi bản Final · 07/12/2026

# 1. Phạm Nguyễn Đức Hưng — 2251162026, 64HTTT4
**Đề tài:** Hệ thống quản lý và đặt phòng khách sạn trực tuyến kết hợp Chatbot AI
**Tệp nhận:** `DATN_PHAMNGUYENDUCHUNG_64HTTT4.docx`

Hưng ơi, thầy đã đọc hết bản em nộp 04/12. Phần kỹ thuật của em là điểm sáng, nhưng bản Final này **chưa được coi là chốt** vì còn thiếu đúng hai thứ đề cương đã ghi là bắt buộc. Chi tiết:

### Điểm đạt — giữ nguyên, đừng làm mất khi sửa
- **Kết quả kiểm thử có minh chứng thật, không mô tả chung chung.** Em nêu 170 request gửi đồng thời → 30×HTTP 201 và 140×HTTP 409, khớp với 30/30 lượt đặt thành công; VNPay sandbox 9/9; phân quyền 8/8 + 24/24; có p50/p95. Đây là cách viết mà các bạn khác cần học theo.
- **Cơ chế chống trùng lịch có căn cứ học thuật**, không chỉ "em làm thế": transaction READ COMMITTED + `SELECT … FOR UPDATE`, trích TLTK [8][9][10][18].
- **Thiết kế đi đủ chuỗi**: 7 use case chính + UC08–27 ở phụ lục, sơ đồ activity/sequence/class, 18 bảng CSDL.
- **Thể thức khung đúng**: A4, Times New Roman 13, giãn dòng 1.5, số trang tách section (i./1.), không đánh số trang bìa, trích dẫn IEEE [1]–[19] có cặp trong bài ↔ danh mục.

### Chưa đạt — phải bổ sung
1. **Khảo sát thực tế.** Đề cương mục 1.6 ghi rõ: khảo sát ≥1 cơ sở lưu trú, **có biên bản** và **sơ đồ AS-IS đưa vào Chương 1**. Chương 1 hiện chỉ khảo sát 2 hệ thống trên mạng. Thiếu biên bản + AS-IS là thiếu bằng chứng nghiệm thu, hội đồng hỏi là em không trả lời được.
2. **Nghiệm thu end-to-end MVP.** Em ghi "dùng thử tại cơ sở lưu trú đang chờ"; thanh toán mới callback mô phỏng; giao diện chụp toàn "dữ liệu minh họa"; email/hóa đơn chưa kiểm thử. Phải chốt trạng thái từng mục.
3. **Chatbot.** Mới có 23 ca test tích hợp; chính em viết "chất lượng câu trả lời của Gemini cần đánh giá riêng". Em phải hoặc làm bộ câu hỏi/đáp án đối chiếu, hoặc nói thẳng trong Hạn chế + Hướng phát triển rằng đây là phạm vi không đánh giá — không để hội đồng hiểu nhầm là em đã đánh giá.

### Lỗi thể thức phải sửa trước khi in
- Mục **1.1.4 copy nguyên văn 1.1.3** → xoá hoặc viết lại.
- Đề mục Chương 1–2 đang đặt bằng **list đánh số, không dùng Heading 1/2/3** → mục lục sẽ liệt hỏng khi in. Chuyển hết sang Heading style rồi rebuild mục lục.
- Phụ lục **đánh số lại caption từ "Hình 1./Bảng 1."** và lẫn kiểu "Bảng 5:" với "Bảng 6." → thống nhất một hệ số theo chương/bảng biểu dọc toàn bài.
- **Thiếu trang "Nhận xét của GVHD"** — phần bắt buộc.
- Dính chữ "ChatbotAI" (thiếu khoảng trắng); Chương 3 thừa dấu chấm kiểu "3.1." và tiểu mục lẫn "3.2.2.1:" không nhất quán với Chương 1–2.
- **Bỏ phần đề cương đính kèm cuối file**: danh mục TLTK 13 mục trong đó lệch với 19 mục của báo cáo, và vẫn còn dòng "Thành viên thứ hai đang chờ xác nhận" (đây là dấu vết bản tiến độ — em phải trả lời rõ bài là cá nhân hay nhóm).
- Tên file `DUCHUNG` ≠ tên trong bài `ĐỨC HƯNG` → đổi lại cho khớp.
- Ảnh chụp màn hình: kiểm tra còn hiện email/số điện thoại khách thật không, và độ phân giải có in được không.

### Việc cần làm trước khi bảo vệ
1. Bổ sung biên bản khảo sát + sơ đồ AS-IS vào Chương 1, đưa phụ lục kèm ảnh/biên bản.
2. Chốt và báo cáo kết quả: dùng thử tại cơ sở, email xác nhận, trạng thái live của 40/30 ca test (test mode vs production phải ghi rõ).
3. Chuyển toàn bộ đề mục sang Heading, rebuild mục lục + danh mục hình/bảng; sửa 6 lỗi thể thức ở trên.
4. Trả lời thầy câu hỏi: bài cá nhân hay nhóm? Nếu nhóm, nộp bảng phân công có ký.
5. Gửi lại bản cập nhật **trước ngày em chốt với thầy**, kèm 1 file PDF xuất ra để thầy đối chiếu số trang.

### Bổ sung ngày 07/12: điểm dự kiến và gợi ý trình bày trước hội đồng
- **Điểm dự kiến:** hiện tại **7,3**; nếu bổ sung khảo sát/AS-IS, chốt E2E, phạm vi chatbot, sửa Heading: **8,0 – 8,3**.
- **Trình bày:** Pain point là đặt trùng phòng khi đồng thời → `SELECT … FOR UPDATE` → **170 request → 30×201 + 140×409** (dựng biểu đồ) → chatbot: nói rõ chưa đánh giá chất lượng câu trả lời.
- **Câu hỏi cần chuẩn bị:** Vì sao không SERIALIZABLE? VNPay mới sandbox? Cá nhân hay nhóm?

Trình bày 12–15 phút theo 5 phần: 1) Bối cảnh, 2) Pain point, 3) Method, 4) Results (35–40% thời gian), 5) Hướng phát triển & kết luận. Tiêu đề slide là câu kết luận. Chủ động nói chỉ tiêu chưa đạt. Demo quay sẵn video dự phòng.
