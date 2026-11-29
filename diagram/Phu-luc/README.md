# Sơ đồ Phụ lục báo cáo MyHotel

Đây là các sơ đồ dùng cho Phụ lục đã rút gọn của `docs/Bao_cao_DATN_Pham_Nguyen_Duc_Hung.docx`.

Mở `MyHotel-Phu-luc.drawio` để có toàn bộ 16 trang trong một tệp, hoặc mở bộ riêng của từng nhóm dưới đây.

| Thư mục | Nội dung | Số trang draw.io |
| --- | --- | --- |
| PL1_Phan-ra-chuc-nang | Toàn hệ thống: một sơ đồ tổng quát và bảy hình chi tiết theo sáu nhóm module | 8 |
| PL2_UseCase | Nghiệp vụ bổ sung tại quầy và quản lý voucher | 2 |
| PL4_Activity | Phí phát sinh, hủy đặt phòng qua PUT và thêm/sửa voucher | 3 |
| PL5_Sequence | Tuần tự của ba luồng xử lý tương ứng | 3 |

Mỗi thư mục có một tệp `.drawio` nhiều trang, XML từng biểu đồ và thư mục `Hinh` chứa SVG/PNG. Trong diagrams.net, chọn **File → Open From → Device** để mở tệp `.drawio` hoặc XML. Các hình và chữ đều chỉnh sửa được; PNG được dùng để chèn báo cáo.

Phụ lục 3 chỉ đặc tả bốn Use Case UC17, UC18, UC13 và UC23. Phụ lục 6 chỉ mô tả sáu bảng bổ sung phục vụ phí, tồn kho và voucher. Các sơ đồ Chương 2 và Chương 3 tiếp tục nằm trong các thư mục đánh số cũ; các nguồn phụ lục cũ vẫn được giữ để tham khảo.

`manifest.json` ánh xạ hình, kích thước và phạm vi module. Phân rã chức năng bao phủ đủ 22 module trong `backend/src/routes/index.js`; các nhánh chỉ có API hoặc mới có giao diện được ghi rõ. Không dùng sơ đồ để suy ra mọi vai trò đều được cấp quyền sử dụng mọi API.
