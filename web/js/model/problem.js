(() => {
  const route = "s = (r, c, E, V)";
  const groups = [
    ["uninformed","Tìm kiếm không thông tin",route,"Rà soát khu vực có thể có người gặp nạn.","G(s) ⇔ V = ∅ ∧ (r, c) = trạm","BFS và IDS ưu tiên số bước. UCS cực tiểu chi phí g(n)."],
    ["informed","Tìm kiếm có thông tin",route,"Tìm đường dựa trên khoảng cách, địa hình và nguy hiểm.","f(n) = g(n) + h(n)","Cực tiểu f. Greedy dùng h, A* cộng g và h, RBFS truyền giới hạn f_limit."],
    ["local","Tìm kiếm cục bộ","s = (vπ₁, …, vπₖ)","Tối ưu thứ tự cứu để giảm thời gian và năng lượng.","VALUE(s) = −J(s)","Cực đại VALUE. J = wₜT + wₑE + wᵣR + wₚΣ pᵢtᵢ. T là thời gian đi, E là năng lượng tiêu hao, R là rủi ro, pᵢ là mức khẩn cấp và tᵢ là thời điểm cứu. Đổi chỗ hoặc đảo đoạn 2-opt, có thể chèn trạm sạc."],
    ["csp","Thỏa mãn ràng buộc","s = phép gán bộ phận {Xᵢ ↦ lượt}","Chọn tuyến thỏa điều kiện địa hình, năng lượng và an toàn.","∀j, Cⱼ(s) = đúng","Thỏa mãn ràng buộc. Gán mỗi nạn nhân một lượt khả thi, khác nhau. Kiểm tra vật cản, năng lượng, khoảng cách an toàn và cứu mức 3 trước mức 1."],
    ["complex","Môi trường phức tạp","b ⊆ S · tập trạng thái vật lý có thể","Xử lý cây đổ, sạt lở, mất GPS và bản đồ chưa biết.","∀s ∈ b, kế hoạch đạt G","AND-OR phân nhánh theo kết quả không tất định. Sensorless cần một chuỗi hành động chung. LRTA* đánh giá chi phí thực tế chia cho chi phí tối ưu khi biết bản đồ."],
    ["adversarial","Tìm kiếm đối kháng","s = (vị trí, hiểm họa, lượt đi)","Đề xuất robot đối đầu môi trường bất lợi. Đề T2 mô tả nhiều robot phối hợp chia vùng.","Eval = 100·Σ pᵢ đã cứu − 3·d_đích − chi phí","Cực đại Utility ở MAX, cực tiểu ở MIN. Terminal-Test xác định kết thúc. Alpha-Beta dùng Eval khi cắt độ sâu, môi trường có thể làm cây đổ ở ô kề."]
  ];
  RescueApp.groups = Object.fromEntries(groups.map(([id,name,state,use,formula,objective])=>[id,{name,state,use,formula,objective}]));
  RescueApp.weights = {time:1, energy:1, risk:1, priority:1};
  RescueApp.problem = {
    initial: "Tại trạm, E = Emax, V gồm mọi nạn nhân.",
    actions: "Lên, xuống, trái, phải. Cứu tại ô nạn nhân chưa cứu. Sạc tại trạm sạc.",
    transition: "Ở trong biên, tránh vật cản. Trừ E theo địa hình ô đến, E ≥ 0. Cứu loại nạn nhân khỏi V. Sạc đặt lại Emax.",
    goal: "Giả định V = ∅ và robot về trạm cứu hộ.",
    cost: "Tổng chi phí địa hình và phạt khi vào ô kề lửa hoặc sạt lở. Cứu và Sạc mỗi lần có chi phí 1."
  };
})();
