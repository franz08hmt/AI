(() => {
  const app=RescueApp,{element:el,byId:get}=app;
  const frontier="Bước|Nút được lấy ra|Frontier|Explored";
  const csp="Bước|Biến được chọn|Giá trị thử|Miền còn lại sau lan truyền|Ràng buộc vi phạm|Quyết định";
  const schemas={"frontier-explored":frontier,"frontier-explored-h":frontier.replace("Frontier","Frontier (h)"),"frontier-explored-gh":frontier.replace("Frontier","Frontier (g, h), f"),dls:"State|Depth|Action|Next State|Result",rbfs:"Lần gọi|Nút hiện tại|Các nút con (F)|Best|Alternative|f_limit|Quyết định",hc:"Step|Current|Neighbors|Neighbor cao nhất|Quyết định",sa:"t|T|Current|Chọn → Next|ΔE|p · r|Quyết định",lbs:"Step|k trạng thái hiện tại|Successors|k tốt nhất được giữ|Quyết định",csp,ac3:csp+"|Cung (Xi, Xj)|Giá trị bị loại","and-or":"Bước|Nút (OR/AND)|Trạng thái hoặc belief state|Hành động|Các kết quả|Kế hoạch con",belief:"Bước|Belief state|Hành động|Belief state mới|Đích?",online:"Bước|s|Ô mới quan sát|H(s) trước → sau|Hành động",game:"Nút|Loại|Độ sâu|Giá trị|Cắt tỉa","game-ab":"Nút|Loại|Độ sâu|α|β|Giá trị|Cắt tỉa"};
  app.renderTrace=()=>{
    const a=app.selected,cols=schemas[a.traceSchema].split("|");
    if(a.id==="ucs") cols[2]="Frontier (g)";
    get("ten-bang").textContent="Bảng chạy · "+a.name+(a.id==="ids"?" · Theo từng lượt L = 0, 1, 2, …":"");
    const header=el("tr");cols.forEach(c=>header.append(el("th",c,{scope:"col"})));
    const empty=el("tr");empty.append(el("td","Chưa chạy thuật toán",{colspan:cols.length}));
    get("cot").replaceChildren(header);get("dong").replaceChildren(empty);
  };
  app.initTabs=()=>{
    const ids=["bang","nhat-ky","cay-tim-kiem"];
    function activate(index,focus) {
      ids.forEach((id,i)=>{
        const b=get("tab-"+id);b.setAttribute("aria-selected",i===index);b.tabIndex=i===index?0:-1;get(id).hidden=i!==index;
        if (i===index && focus) b.focus();
      });
    }
    ids.forEach((id,i)=>{
      const b=el("button",["Bảng chạy","Nhật ký","Cây tìm kiếm / cây trò chơi"][i],{id:"tab-"+id,type:"button",role:"tab","aria-controls":id});
      get(id).setAttribute("aria-labelledby",b.id);get(id).tabIndex=0;
      b.onclick=()=>activate(i,false);
      b.onkeydown=e=>{
        const keys={Home:0,End:2,ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3};
        if(e.key in keys){e.preventDefault();activate(keys[e.key],true);}
      };
      get("tabs").append(b);
    });
    activate(0,false);
  };
})();
