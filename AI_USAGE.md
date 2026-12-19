# Nhật ký sử dụng AI

Nhóm 3 · Đề T2 Robot cứu nạn trong rừng · Môn Trí tuệ nhân tạo

| Thành viên | MSSV |
|---|---|
| Phạm Thiên Phúc | 21110075 |
| Huỳnh Minh Tài | 22110068 |
| Nguyễn Huy Thái | Đang cập nhật |

Công cụ thực hiện phiên này là OpenAI Codex trong ứng dụng Codex. Nhật ký cá nhân ở thư mục cha có ghi các lần dùng Claude (Anthropic) trong Claude Code cho bài tập trước.

Đề lấy từ FINAL TOPICS.pdf. Hai ảnh nhóm gửi dùng tham khảo màu và bố cục. Quy ước bảng chạy, Frontier/Explored và VALUE dựa trên bài tập trên lớp. Đã đọc các phần liên quan trong giáo trình AIMA và mã web bài robot hút bụi.

| Giai đoạn | Phần dùng AI | Cách kiểm tra |
|---|---|---|
| 1 | Dựng HTML, CSS, JS và SVG. Soạn mô hình, đề xuất phân công, chi phí, hàm mục tiêu và schema bảng chạy. | Mở Chrome qua HTTP và file, chụp bốn kích thước, thử bàn phím, kiểm DOM, JSON-LD, tương phản và lựa chọn thuật toán. Duyệt liên thông riêng để kiểm bản đồ. |
| Giai đoạn 2 · phần Tài | AI hỗ trợ cài UCS, A*, SA, Forward Checking, belief-state và Alpha-Beta, nối bảng chạy và hoạt ảnh. | Kiểm thử trường hợp nhỏ, vật cản, năng lượng, tính lặp lại của SA và thao tác trên trình duyệt. Các giả định, giới hạn và phần cần hỏi giảng viên ghi trong README. |

Phân công, chi phí, dung lượng pin, yêu cầu quay về trạm, trọng số VALUE/Eval và cách hiểu đối kháng chờ nhóm xác nhận. Cần đối chiếu schema mới với slide giảng viên. Font dùng qua mạng và có fallback hệ thống.
