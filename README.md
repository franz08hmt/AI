# Robot cứu nạn trong rừng

Đồ án cuối kì Trí tuệ nhân tạo · Đề T2 · Nhóm 3

Thành viên gồm Phạm Thiên Phúc (21110075), Huỳnh Minh Tài (22110068), Nguyễn Huy Thái (MSSV đang cập nhật). Mỗi người phụ trách một thuật toán trong mỗi nhóm. Bảng phân công hiển thị trong ứng dụng.

## Mở và trình bày

Chọn nhánh `Tài` trên GitHub hoặc checkout nhánh này sau khi clone. Mở `web/index.html` bằng trình duyệt. Có thể mở từ thư mục gốc của repo bằng `python -m http.server 8775 --directory web`, sau đó vào `http://127.0.0.1:8775/`.

Chọn bản đồ, chọn **Theo thành viên → Huỳnh Minh Tài**, chọn một nhóm rồi nhấn **Tìm lời giải**. Mở tab **Bảng chạy** để xem các bước. Nếu tìm được đường đi, dùng **Từng bước** hoặc **Chạy robot** và **Tạm dừng**. Bản đồ nhỏ 5 × 6 thích hợp để đối chiếu bảng. Bản đồ 1 × 2 giúp quan sát belief-state và Alpha-Beta. Có thể vẽ lại địa hình bằng chuột, hoặc chọn bút, di chuyển trong lưới bằng phím mũi tên và nhấn Enter hay Space.

Tại nhánh `Tài`, sáu thuật toán của Tài đã được cài đặt. Những thuật toán của các thành viên khác vẫn giữ cấu hình để nhóm tiếp tục tích hợp. Các nhánh khác có thể chưa chứa mã trên nhánh Tài. Thông tin trong README mô tả bản chạy của nhánh `Tài`.

## Mô hình bài toán

Với UCS và A*, trạng thái là `(r, c, E, V)`, gồm vị trí, pin và tập nạn nhân chưa cứu. Các nạn nhân `v1`, `v2`, … được đánh số theo thứ tự hàng rồi cột trên bản đồ. Trạng thái đầu ở vị trí robot, pin đầy và chưa cứu ai. Hành động di chuyển bốn hướng, Cứu tại ô nạn nhân và Sạc tại trạm sạc. Không được đi vào vật cản hoặc để pin âm. Đích là cứu hết và về trạm cứu hộ.

Di chuyển trừ pin theo chi phí địa hình của ô đến. Chi phí đường đi cộng chi phí địa hình, cộng 1 nếu ô đến kề ít nhất một ô cháy hoặc sạt lở. Cứu và Sạc mỗi hành động có chi phí 1, không trừ pin. Đây là giả định cần nhóm thống nhất. Trạm sạc nạp đầy pin. Bản đồ ban đầu có thể sửa và có thể không có lời giải.

| Thuật toán của Tài | Cách thể hiện trong demo |
|---|---|
| UCS | Lấy nút có `g` nhỏ nhất. Nút đồng chi phí xử lý theo thứ tự được thêm vào Frontier. Kiểm tra đích khi lấy ra. Bảng có nút lấy ra, Frontier, Explored và `g`. |
| A* | Thực hiện cùng quy trình với `f = g + h`. Heuristic là khoảng cách Manhattan lớn nhất qua một nạn nhân chưa cứu rồi về trạm. Khi đã cứu hết, dùng Manhattan về trạm. Có thể chọn `h = 0` để đối chiếu UCS. |
| Simulated Annealing | Trạng thái là thứ tự cứu. Một láng giềng được tạo bằng đổi chỗ hai nạn nhân. Tìm tuyến khả thi cho thứ tự đó bằng A*. `VALUE = −(số bước di chuyển + pin tiêu hao + phạt rủi ro + Σ mức khẩn cấp × thời điểm cứu)` với các trọng số bằng 1. Bảng cho thấy T, current, next, ΔE, p và số ngẫu nhiên r. Cùng seed cho cùng kết quả khi không chạm giới hạn thời gian. |
| Forward Checking | Gán mỗi nạn nhân vào một lượt khác nhau, lọc miền các biến chưa gán sau mỗi lần gán và quay lui khi miền rỗng. Ràng buộc ưu tiên mức 3 trước mức 1. Một thứ tự đầy đủ được kiểm bằng tìm đường có pin và vật cản. Đây là mô hình một robot, không phải bài phân công nhiều robot. |
| Belief-state | BFS tìm một chuỗi hành động chung cho mọi vị trí ban đầu có thể. Robot không biết vị trí ban đầu nhưng biết bản đồ và nạn nhân. Belief đầu gồm mọi ô đi được với pin đầy. Va vật cản hoặc ra biên thì đứng yên. Cứu/Sạc ở ô không phù hợp không thay đổi trạng thái. Bảng ghi kích thước belief, hành động và belief mới. |
| Alpha-Beta | MAX điều khiển robot, MIN chọn giữ nguyên hoặc đặt một cây đổ vào ô kề hợp lệ sau mỗi lượt. Cây không rơi vào trạm, trạm sạc hoặc nạn nhân. Eval là `100 × tổng mức nạn nhân đã cứu − 3 × khoảng cách Manhattan tới mục tiêu gần nhất − chi phí đã đi`. Khi cứu hết và về trạm, Utility là `10000 − chi phí`. Bảng có MAX/MIN, độ sâu, α, β và các nhánh được cắt. |

Những phép thử không thành công được báo Failure hoặc Đạt giới hạn. SA là tối ưu cục bộ nên không đảm bảo tối ưu. Alpha-Beta tìm nước đi theo độ sâu giới hạn và có thể chưa cứu hết khi gặp lặp hay giới hạn. Chi phí trong mô hình Alpha-Beta là chi phí địa hình cộng Cứu/Sạc, chưa cộng phạt kề cháy. Trong belief-state, một hành động thử không làm thay đổi trạng thái có chi phí hiển thị 1. BFS trên belief tối ưu số hành động trong mô hình này, không tối ưu chi phí địa hình.

## Giới hạn và điểm cần thống nhất

- UCS/A* dừng sau tối đa 15.000 nút hoặc khoảng 3 giây. Bảng lưu tối đa 200 dòng, Frontier/Explored mỗi dòng hiển thị tối đa 20 nút. Dấu `…` cho biết danh sách bị rút gọn.
- SA thực hiện tối đa 30 lượt hoặc khoảng 2,5 giây, dừng nếu nhiệt độ dưới 0,01. Tuyến của mỗi thứ tự chỉ được đánh giá khi A* con tìm thấy lời giải trong 6.000 nút hoặc 0,5 giây. Vì có giới hạn thời gian, hai lần cùng seed có thể khác khi máy chạm giới hạn này.
- Forward Checking kiểm tối đa 60 thứ tự hoặc khoảng 5 giây. Nếu bộ tìm đường đạt giới hạn, kết quả là Đạt giới hạn, không kết luận vô nghiệm. Belief-state giới hạn 2.500 belief hoặc khoảng 3 giây, tối đa 10 nạn nhân. Alpha-Beta giới hạn độ sâu 4, 10.000 nút, 2 giây và 40 lượt.
- Đề T2 mô tả nhiều robot phối hợp trong hàng Adversarial Search. Mô hình robot đối đầu môi trường là giả định để minh họa Alpha-Beta, cần hỏi giảng viên. Pin, phạt rủi ro, trọng số VALUE, Eval và yêu cầu quay về trạm cũng cần chốt.
- Bảng Forward Checking, belief-state và game cần đối chiếu thêm với slide của giảng viên. SA, UCS, A* và belief-state đã tham khảo các bài tập cũ của Tài. Các con số, công thức và giới hạn chạy ở trên là quy ước của bản demo.

## Cấu trúc và vị trí mã

- `web/js/config/` chứa thành viên, thuật toán, địa hình và bản đồ. `web/js/model/problem.js` mô tả các nhóm trạng thái và hàm mục tiêu.
- `web/js/algorithms/route.js` chứa UCS, A*, sinh hành động, kiểm tra đích và lưu bảng Frontier/Explored.
- `web/js/algorithms/ordering.js` chứa Simulated Annealing và Forward Checking. Các dòng trace được tạo ngay trong vòng lặp hoặc khi gán, quay lui.
- `web/js/algorithms/belief.js` chứa chuyển trạng thái, hợp nhất belief và BFS trên belief-state.
- `web/js/algorithms/alpha-beta.js` chứa sinh nước đi MAX/MIN, Eval và hàm đệ quy cắt tỉa.
- `web/js/ui/` nối kết quả với bảng, trạng thái và hoạt ảnh. `AI_USAGE.md` ghi quá trình dùng AI.
