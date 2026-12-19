(() => {
  const app = RescueApp;
  app.terms = {
    BFS:"Breadth-First Search", UCS:"Uniform-Cost Search", IDS:"Iterative Deepening Search",
    RBFS:"Recursive Best-First Search", "AC-3":"Arc Consistency Algorithm 3",
    "LRTA*":"Learning Real-Time A*", CSP:"Constraint Satisfaction Problem"
  };
  app.algorithms = new Map();
  // Phase 2: run(problem, params) returns {status,path,cost,expanded,energyUsed,rescued,trace,objective}.
  app.registerAlgorithm = algorithm => app.algorithms.set(algorithm.id, algorithm);
  const num = (id,label,value,min,max,step,hint) => ({id,label,type:"number",default:value,min,max,step,hint});
  const seed = num("seed","Hạt giống",42,0,2147483647,1,"Cùng hạt giống để tái lập phép chọn.");
  const depth = num("depth","Độ sâu cắt",4,1,4,1,"Số lượt nhìn trước khi dùng Eval, tối đa 4.");
  const heuristic = {id:"heuristic",label:"Heuristic h(n)",type:"select",default:"Xa nhất và về trạm",options:["Xa nhất và về trạm","h(n) = 0"],hint:"Cận dưới theo khoảng cách Manhattan."};
  const no = "Không bảo đảm";
  const finite = "Có, khi b hữu hạn";
  const rows = [
    ["bfs","BFS","frontier-explored","Mở rộng theo từng tầng bằng hàng đợi.",finite,"Khi chi phí bước bằng nhau","O(bᵈ)","O(bᵈ)"],
    ["ucs","UCS","frontier-explored","Lấy nút có chi phí đường đi g nhỏ nhất.", "Có, b hữu hạn và bước ≥ ε > 0","Có với chi phí bước ≥ ε > 0","O(b^(1+⌊C*/ε⌋))","O(b^(1+⌊C*/ε⌋))"],
    ["ids","IDS","dls","Lặp tìm kiếm giới hạn độ sâu với L tăng dần.",finite,"Khi chi phí bước bằng nhau","O(bᵈ)","O(bd)",[num("limit","L tối đa",20,0,200,1,"Đạt trần trước đích có thể trả về Cutoff.")]],
    ["greedy","Greedy Best-First","frontier-explored-h","Chọn nút có h(n) nhỏ nhất.","Có trên đồ thị hữu hạn khi loại lặp",no,"O(bᵐ)","O(bᵐ)",[heuristic]],
    ["astar","A*","frontier-explored-gh","Chọn nút có tổng g(n) + h(n) nhỏ nhất.","Có với b hữu hạn, bước ≥ ε > 0","h nhất quán trên đồ thị, h chấp nhận được trên cây","Hàm mũ trong trường hợp xấu","Hàm mũ trong trường hợp xấu",[heuristic]],
    ["rbfs","RBFS","rbfs","Đệ quy theo nút tốt nhất, giữ F và f_limit.","Có với b hữu hạn, bước ≥ ε > 0","Có với h chấp nhận được","Phụ thuộc h và số lần tái sinh","O(bd)",[heuristic]],
    ["hc","Hill Climbing","hc","Chọn láng giềng có VALUE cao nhất.",no,no,"O(tb)","O(b) nếu lưu láng giềng",[num("sideways","Số lần đi ngang",0,0,100,1,"Giới hạn bước liên tiếp trên cao nguyên.")]],
    ["sa","Simulated Annealing","sa","Có thể nhận bước giảm VALUE theo nhiệt độ.",no,"Hội tụ xác suất với lịch nguội đủ chậm","O(t) lần lấy mẫu","O(1) trạng thái",[num("temperature","Nhiệt độ T₀",10,0.1,1000,0.1,"Nhiệt độ ban đầu."),num("alpha","Hệ số nguội α",0.95,0.01,0.99,0.01,"Nhân nhiệt độ sau mỗi vòng."),seed]],
    ["lbs","Local Beam Search","lbs","Giữ k trạng thái tốt nhất trong tập kế tiếp.",no,no,"O(tkb log(kb)) nếu sắp xếp","O(kb)",[num("k","Độ rộng chùm k",3,1,100,1,"Số trạng thái được giữ lại."),seed]],
    ["bt","Backtracking","csp","Gán lần lượt, quay lui khi vi phạm.","Có với miền hữu hạn","Bài toán khả thi","O(Dⁿ) phép thử","O(n) phép gán"],
    ["fc","Backtracking + Forward Checking","csp","Loại giá trị không phù hợp ở biến chưa gán.","Có với miền hữu hạn","Bài toán khả thi","O(Dⁿ) nút, thêm phí lọc miền","Phụ thuộc cách lưu miền"],
    ["ac3","AC-3","ac3","Lan truyền nhất quán cung, có thể còn miền nhiều giá trị.","Chỉ đầy đủ cho nhất quán cung","Không tối ưu hóa","O(eD³)","O(e + nD)"],
    ["andor","AND-OR Search","and-or","Chọn hành động OR và xét mọi kết quả AND.","Với cây hữu hạn và kế hoạch mạnh phi chu trình",no,"Hàm mũ theo độ sâu","Phụ thuộc kích thước kế hoạch"],
    ["belief","Belief-state Search","belief","Tìm kế hoạch chung cho mọi trạng thái có thể.","Có với BFS trên belief hữu hạn","Ít bước nhất với BFS","Tối đa 2^|S| belief trước khi xét chi phí chuyển","O(2^|S| · |S|)"],
    ["lrta","LRTA*","online","Quan sát tại chỗ và cập nhật H(s).","Với không gian hữu hạn, thăm dò an toàn",no,"Phụ thuộc số bước thực tế","O(|S|·|A|)"],
    ["minimax","Minimax","game","MAX chọn lợi ích lớn nhất, MIN chọn nhỏ nhất.","Có trên cây hữu hạn","Đối thủ tối ưu, duyệt tới lá","O(bᵐ)","O(bm)",[depth]],
    ["alpha-beta","Alpha-Beta Pruning","game-ab","Bỏ nhánh không thể đổi quyết định Minimax.","Có trên cây hữu hạn","Như Minimax cùng độ sâu","O(bᵐ), tốt nhất O(b^(m/2))","O(bm)",[depth]],
    ["expectimax","Expectimax","game","Tính kỳ vọng theo phân phối hiểm họa.","Có trên cây hữu hạn","Theo kỳ vọng với phân phối đúng và duyệt tới lá","O(bᵐ) kể cả nhánh ngẫu nhiên","O(bm)",[depth]]
  ];
  rows.forEach(([id,name,traceSchema,description,complete,optimal,time,space,params=[]],i)=>{
    const group = Object.keys(app.groups)[Math.floor(i/3)];
    const owner = Object.keys(app.team)[i%3];
    app.registerAlgorithm({id,name,group,owner,traceSchema,description,properties:{complete,optimal,time,space},params,status:"chua-cai",studiedInClass:i<9 || id==="belief",objective:app.groups[group].objective});
  });
})();
