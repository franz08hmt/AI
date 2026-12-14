# Nghiệm thu giao diện giai đoạn 1

Bản demo HTML, CSS và JavaScript thuần được triển khai cục bộ. Bốn ảnh PNG cùng thư mục ghi lại khung nhìn đầu trang. Cảnh rừng nhiều lớp, trực thăng và biểu tượng địa hình là SVG. Giao diện dùng xanh tối cho rừng, rêu cho thao tác, xanh suối cho nước, cam và đỏ cho cảnh báo. Ảnh tham chiếu không được đưa vào gói bàn giao.

## Kết quả kiểm tra Chrome

| Kiểm tra | Kết quả |
|---|---|
| HTTP | Mở trang bằng cấu hình tương đương final-rescue ở 127.0.0.1:8775. Hai tài liệu footer đều trả HTTP 200. |
| Tệp cục bộ | Mở trực tiếp web/index.html bằng file://, tạo đủ 192 ô cho bản đồ mặc định và khởi tạo thuật toán được chọn. |
| Console | 0 lỗi thực thi và 0 cảnh báo/lỗi trong các phiên ghi nhận qua Chrome DevTools Protocol. |
| Duyệt bằng bàn phím | Tab đầu đến skip link. Enter đến #mo-phong. Từ đó 30 lần Tab tới liên kết README trong cấu hình đã kiểm. |
| Lưới và tabs | Mũi tên phải rồi Space tô được rừng. End/Home về cuối/đầu hàng. Tab bảng chạy → mũi tên phải đến Nhật ký → End đến Cây → Home về Bảng chạy. |
| Điều khiển chuột | Menu di động mở/đóng, ẩn/hiện chú giải, phóng lưới 1× → 1,5×, thu lại, vẽ và đặt lại mẫu. Nút sương mù đổi lớp CSS. |
| Cỡ trang | Chiều rộng yêu cầu 375, 768, 1280, 1920 px. clientWidth/scrollWidth lần lượt 360/360, 753/753, 1265/1265, 1905/1905. Phần chênh 15 px là thanh cuộn dọc. Thử thêm 320 px đạt 305/305. |
| Zoom trình duyệt | Chrome với mức zoom mặc định 200%, cửa sổ 1280 px, devicePixelRatio = 2, clientWidth = scrollWidth = 621. |
| Giảm chuyển động | Giả lập prefers-reduced-motion: reduce. animationName của mưa và lớp cảnh sương đều là none. |
| Cấu trúc | 1 H1, 6 H2, 13 H3. 0 ID trùng, 0 input/select thiếu label, 0 ảnh hoặc SVG mang nghĩa thiếu tên. Cây accessibility nhận diện grid “Bản đồ cứu nạn” và meter “Năng lượng còn lại”. |
| SEO | Meta description 159 ký tự. JSON-LD parse thành công. Cả 5/5 cặp câu hỏi và trả lời khớp nguyên văn FAQ hiển thị. |
| Thuật toán | Đã chọn 18/18 cấu hình, kiểm số trường tham số, bộ lọc, schema và điều kiện ẩn Explored. Mỗi bộ lọc thành viên trả về 1 thuật toán/nhóm × 6 nhóm. |
| Bảng | UCS có g, Greedy có h, A* có (g,h) và f. IDS dùng 5 cột đệ quy, RBFS có f_limit. AC-3 thêm hai cột cung và giá trị bị loại. Chỉ Alpha-Beta hiện hai cột α, β. Các kết quả để trống cho tới giai đoạn 2. |

## Kiểm dữ liệu bản đồ

Đã kiểm số trạm bằng 1, hàng bằng nhau và bảng ký tự hợp lệ. Một phép duyệt liên thông độc lập với ứng dụng xác nhận tất cả nạn nhân tới được từ trạm trên địa hình tĩnh.

| Mẫu | Lưới | Số ô tới được | Nguy kịch / Khẩn cấp / Ổn định | Emax |
|---|---:|---:|---:|---:|
| Khoảnh rừng nhỏ | 5 × 6 | 29 | 0 / 1 / 1 | 40 |
| Rừng mưa sương mù | 12 × 16 | 187 | 1 / 2 / 1 | 96 |
| Cháy rừng lan rộng | 16 × 20 | 284 | 2 / 2 / 2 | 140 |

Figcaption đọc đúng kích thước, mức nạn nhân và Emax khi đổi mẫu. Mỗi lần chỉnh ô, tọa độ, tóm tắt cho trình đọc màn hình và danh sách nạn nhân được dựng từ bản đồ hiện tại.

## Đo tương phản

Tỷ số đo qua getComputedStyle và công thức độ chói tương đối sRGB. Chữ chính/nền 15,66:1. Chữ phụ/panel 9,11:1. Chữ trên nút rêu 11,59:1. Viền select/nền input 6,83:1. Viền ô/nền suối 4,38:1, viền ô/nền rừng 5,03:1, viền ô/nền đường mòn 4,73:1. Đã tăng độ sáng viền sau lần đo đầu 2,96:1 ở ô suối.

## Dàn ý heading ở desktop

- H1 Robot cứu nạn trong rừng
  - H2 Mô phỏng
    - H3 Bảng điều khiển
    - H3 Bản đồ hiện trường
    - H3 Trạng thái và hàm mục tiêu
  - H2 Bảng chạy và nhật ký
  - H2 Mô hình hóa bài toán
    - H3 PEAS của robot
    - H3 Bộ năm ⟨I, A, T, G, C⟩
    - H3 Phân loại môi trường
    - H3 Heuristic cho bốn hướng đi
    - H3 Tìm kiếm không thông tin
    - H3 Tìm kiếm có thông tin
    - H3 Tìm kiếm cục bộ
    - H3 Thỏa mãn ràng buộc
    - H3 Môi trường phức tạp
    - H3 Tìm kiếm đối kháng
  - H2 Phân công 18 thuật toán
  - H2 Hỏi đáp nhanh
  - H2 Nhóm thực hiện

Tablet và điện thoại đưa bản đồ lên trước form trong cả bố cục và thứ tự DOM.

## Tám thẻ div viết tay trong index.html

1. hero-copy đặt chữ lên cảnh SVG.
2. workspace bố trí ba panel.
3. map-scroll giới hạn cuộn ngang bản đồ.
4. luoi là widget ARIA grid.
5. tabs là widget ARIA tablist.
6. Vùng cuộn bảng chạy có tên truy cập và tabindex.
7. the-nhom xếp các article mô hình theo lưới.
8. Vùng cuộn của bảng phân công có tên truy cập và tabindex.

Lưới sinh thêm row và gridcell ở runtime theo kích thước bản đồ.

## Giới hạn và quyết định cần xác nhận

Chưa thử đọc thực tế bằng NVDA/VoiceOver, chưa nghiệm thu độc lập toàn bộ WCAG 2.2 AA và chưa đối chiếu bảng mới với slide giảng viên. Chưa có kết quả chạy thuật toán trong giai đoạn này. Phạm vi kiểm là Chrome trên Windows. Mặc định mở bản đồ rừng mưa, năm học 2026–2027. Cần nhóm chốt phân công, pin, chi phí/rủi ro, điều kiện về trạm, hệ số VALUE/Eval và xác suất hiểm họa. Cần hỏi giảng viên về cách diễn giải nhóm đối kháng. Thứ tự cài thuật toán và hợp đồng run nằm trong README.

## Tệp đã tạo

- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/README.md`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/AI_USAGE.md`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/index.html`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/README.md`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/AI_USAGE.md`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/css/tokens.css`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/css/base.css`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/css/layout.css`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/css/components.css`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/config/team.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/config/terrain.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/config/maps.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/config/algorithms.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/model/problem.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/ui/map-view.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/ui/controls.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/ui/state-panel.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/ui/trace-view.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/web/js/main.js`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/kiem-tra/375.png`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/kiem-tra/768.png`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/kiem-tra/1280.png`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/kiem-tra/1920.png`
- `C:/AI/FINAL_Nhom3_RobotCuuNanRung/kiem-tra/BAO_CAO.md`

## Tệp đã sửa ngoài thư mục mới

- `C:/AI/.claude/launch.json` thêm cấu hình final-rescue.
- `C:/AI/AI_Usage.md` nối mục trỏ tới nhật ký của nhóm.
