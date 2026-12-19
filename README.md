# AI

final-semester project about AI Robot

# Robot cứu nạn trong rừng

Đề T2 · Nhóm 3 · Trí tuệ nhân tạo · Giai đoạn 1

## Mở bản demo

Mở `web/index.html` trực tiếp hoặc chọn cấu hình `final-rescue` trong preview. Tại C:\AI, có thể chạy:

```powershell
python -m http.server 8775 --bind 127.0.0.1 --directory C:/AI/FINAL_Nhom3_RobotCuuNanRung/web
```

Truy cập http://127.0.0.1:8775/. Bản đồ đầu tiên khi mở là **Rừng mưa sương mù**. Để làm bảng tay, chọn **Khoảnh rừng nhỏ (chạy tay)**. Chọn bút rồi nhấp một ô, hoặc đưa focus vào lưới, di chuyển bằng mũi tên và nhấn Enter/Space. Home/End đến hai đầu hàng. Bút robot đặt vị trí bắt đầu tùy chỉnh, giữ nguyên lớp địa hình. Bút trạm dời trạm duy nhất. Đặt lại bản đồ khôi phục mẫu, bỏ các nét vẽ trong phiên.

## Cấu trúc

- `web/index.html` chứa bố cục, mô hình, cảnh rừng SVG, hỏi đáp và JSON-LD.
- `web/css/{tokens,base,layout,components}.css` định nghĩa token, chữ, bố cục và điều khiển.
- `web/js/config/{team,algorithms,terrain,maps}.js` chứa thành viên, danh mục thuật toán, biểu tượng, chi phí và bản đồ.
- `web/js/model/problem.js` chứa bộ năm, mô tả trạng thái, mục tiêu và trọng số đề xuất.
- `web/js/ui/{map-view,controls,state-panel,trace-view}.js` xử lý bốn vùng tương tác. `web/js/main.js` kết nối các vùng bằng namespace `RescueApp`.
- `AI_USAGE.md` ghi phạm vi dùng AI. Hai tệp Markdown trong `web/` là bản sao của tài liệu ở thư mục cha, để footer mở được khi phục vụ riêng thư mục web.

## Giả định và những điểm cần chốt

- Phân công đề xuất, nhóm sẽ chốt. Mỗi người phụ trách một thuật toán trong mỗi nhóm. Chọn AC-3 cho Thái ở nhóm CSP. AC-3 chỉ lan truyền nhất quán cung. Nếu cần nghiệm đầy đủ trên CSP tổng quát, phải kết hợp tìm kiếm.
- Mục tiêu cơ sở là cứu hết và **quay về trạm**. Bản đồ, dung lượng 40/96/140 và chi phí địa hình chờ chốt ở giai đoạn 2. Phạt kề lửa/sạt lở là số không âm, chưa ấn định độ lớn. Cứu và Sạc có chi phí hành động 1. Chi phí đường đi và mức pin là hai đại lượng riêng.
- Bốn hướng đi, tọa độ hiển thị bắt đầu từ 1. Trạng thái ban đầu ở trạm trừ khi người dùng đặt robot riêng. Bản đồ chỉnh tay có thể vô nghiệm. Cấu hình tĩnh đã được kiểm tra tính liên thông, chưa kiểm nghiệm nhiệm vụ theo dung lượng pin.
- Local search dùng hoán vị thứ tự cứu, có thể chèn trạm sạc. Bốn trọng số mặc định bằng 1, cần thống nhất đơn vị và chuẩn hóa trước khi so sánh. Các tham số trên form chỉ là giá trị khởi đầu.
- Cần hỏi giảng viên về cách hiểu đối kháng. Bảng đề T2 mô tả phối hợp chia vùng. Để áp dụng Minimax và Alpha-Beta, nhóm đề xuất robot MAX và môi trường bất lợi MIN. Với Expectimax cần thống nhất phân phối tại CHANCE. Chốt điều kiện kết thúc, hệ số Eval và quy ước khoảng cách tới lửa khi không có lửa.
- Các bảng CSP, AND-OR, belief, online và game cần **đối chiếu lại với slide của cô khi học tới**. Nếu chọn GA sau này thì cũng cần đối chiếu schema GA. Các độ phức tạp dùng b cho hệ số phân nhánh, d cho độ sâu nghiệm nông nhất, m cho độ sâu tối đa, t cho số vòng, D cho cỡ miền, n cho số biến, e cho số cung.
- Năm học hiển thị 2026–2027 theo ngày triển khai. MSSV của Nguyễn Huy Thái đang cập nhật.
- Font Barlow Condensed và Be Vietnam Pro nạp qua Google Fonts, có font hệ thống khi mất mạng. Hai ảnh tham chiếu chỉ dùng để chọn không khí, ánh sáng và màu. Tra cứu ui-ux-pro-max gợi ý dashboard chữ rõ, focus nổi bật. Đã tăng độ sáng của chữ phụ, rêu và viền điều khiển để đọc trên nền rừng. Viền panel trang trí nhẹ hơn viền lưới.

## Hợp đồng giai đoạn 2

Gọi `RescueApp.registerAlgorithm(definition)` sau khi cấu hình nền được nạp. Cùng id thay thế bản đăng ký trước. Giữ các trường id, group, owner, name, description, properties, params, objective, traceSchema, studiedInClass và status. Giao diện đọc metadata của thuật toán đang chọn. Hàm run chỉ bổ sung ở giai đoạn 2.

```js
// Extend the existing metadata when a solver is ready.
RescueApp.registerAlgorithm({
  ...RescueApp.algorithms.get("bfs"),
  status: "xong",
  run(problem, params) {
    // Return the result from the phase-two solver.
    return solveBfs(problem, params);
  }
});
```

`run(problem, params)` trả về `{ status, path, cost, expanded, energyUsed, rescued, trace, objective: { name, direction, value } }`. Status thuộc success, failure, cutoff, stuck hoặc limit, hiển thị Success / Failure / Cutoff / Stuck / Đạt giới hạn. Path là dãy hành động để phát lại. Trace gồm các dòng tương ứng với traceSchema. Schema IDS cần giữ số lượt L. Chỉ bật nút chạy khi đã có bộ điều phối và hàm run thực.

## Thứ tự triển khai

1. Chốt I, A, T, G, C và các chi phí. Tách mô hình thuần khỏi bản đồ đang chỉnh. Viết bảng tay cho mẫu 5 × 6.
2. Cài BFS và UCS, đối chiếu số bước và chi phí. Cắm kết quả, trace và hoạt ảnh vào UI. Sau đó làm IDS, Greedy, A* và RBFS, so A* với UCS.
3. Chốt trọng số, seed và cách tính chi phí một tuyến. Cài HC, SA, LBS. Tiếp theo mô hình hóa biến, miền, ràng buộc rồi cài Backtracking, Forward Checking và AC-3.
4. Thêm kết quả hành động không tất định, belief state, quan sát từng phần và LRTA*. Sau khi giảng viên chốt mô hình đối kháng, triển khai Minimax, Alpha-Beta và Expectimax.

## Tiến độ phân công

Phúc phụ trách BFS, Greedy, Hill Climbing, Backtracking, AND-OR và Minimax. Tài phụ trách UCS, A*, Simulated Annealing, Forward Checking, Belief-state và Alpha-Beta. Thái phụ trách IDS, RBFS, Local Beam Search, AC-3, LRTA* và Expectimax.

Mã nguồn giai đoạn tiếp theo được phát triển trên nhánh của từng thành viên. Nhánh Tài đang phát triển UCS và A*; các chức năng khác vẫn đang chờ cài đặt và kiểm thử. Tham khảo trạng thái và hướng dẫn trong chính nhánh trước khi trình bày.
