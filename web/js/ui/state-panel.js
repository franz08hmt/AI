(() => {
  const app=RescueApp, {byId:get,element:el}=app;
  app.renderState=()=>{
    if (!app.initial || !app.selected) return;
    const {position,energy,victims}=app.initial, algorithm=app.selected, group=app.groups[algorithm.group];
    const states={
      andor:"s ∈ S · nút OR / AND",
      lrta:"s = (r, c, E, V) · quan sát cục bộ"
    };
    get("bieu-dien").textContent=states[algorithm.id]||group.state;
    const meter=el("meter",energy,{min:0,max:energy,low:energy*.2,high:energy*.6,optimum:energy,value:energy,"aria-label":"Năng lượng còn lại"});
    const list=get("trang-thai");
    list.replaceChildren();
    for (const [label,value] of [["Vị trí robot","("+position.join(", ")+")"],["Năng lượng",energy+" / "+energy],["Chưa cứu",victims.length+" nạn nhân"],["Số bước",0]]) {
      const dd=el("dd",value);
      if (label==="Năng lượng") dd.append(meter);
      list.append(el("dt",label),dd);
    }
    const people=el("ul",null,{class:"victims"});
    for (const v of victims) people.append(el("li",v.level+" · "+app.terrain[v.level].name+" ("+v.position.join(", ")+")"));
    list.after(people);get("trang-thai").parentElement.querySelectorAll(".victims").forEach(other=>{if(other!==people)other.remove();});
    const formulas={greedy:"f(n) = h(n)",rbfs:"F = max(g + h, F_cha) · f_limit",ucs:"Cực tiểu g(n)",lrta:"ρ = C_thực tế / C_biết trước",andor:"∀ kết quả, kế hoạch con đạt G",
      sa:"VALUE = −(bước đi + năng lượng + rủi ro + Σ pᵢtᵢ)",
      fc:"∀i, Xᵢ ∈ Dᵢ ∧ all-different(X) ∧ ưu tiên ∧ tuyến khả thi",
      belief:"∀s ∈ belief, kế hoạch đạt G",
      "alpha-beta":"Eval = 100·Σ pᵢ đã cứu − 3·d_đích − chi phí"};
    get("cong-thuc").textContent=formulas[algorithm.id]||group.formula;
    get("huong").textContent=algorithm.objective;
    if (algorithm.group==="local") {
      get("huong").append(" Trọng số đề xuất (thời gian, năng lượng, rủi ro, ưu tiên): ("+
        Object.values(app.weights).join(", ")+"), chờ nhóm chốt.");
    }
    get("chi-so").replaceChildren();
    for(const name of ["Nút mở rộng","Chi phí đường đi","Độ dài đường đi","Năng lượng tiêu hao","Nạn nhân đã cứu","Thời gian (ms)","Kết quả"]) {
      const dd=el("dd");dd.append(el("output",name==="Kết quả"?"Chưa chạy":"—"));get("chi-so").append(el("dt",name),dd);
    }
  };
})();
