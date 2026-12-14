(() => {
  const app=RescueApp,{byId:get,element:el}=app;
  function selectAlgorithm() {
    const a=app.algorithms.get(get("chon-tt").value);
    app.selected=a;
    const description=get("mo-ta");
    description.replaceChildren();
    if (app.terms[a.name]) description.append(el("abbr",a.name,{title:app.terms[a.name]})," · ");
    description.append(a.description+(a.studiedInClass?"":" · Chưa học trên lớp"));
    const properties=get("tinh-chat");properties.replaceChildren();
    Object.values(a.properties).forEach((v,i)=>properties.append(el("dt",["Đầy đủ","Tối ưu","Thời gian","Bộ nhớ"][i]),el("dd",v)));
    const panel=get("tham-so");panel.replaceChildren();
    if (!a.params.length) panel.append(el("p","Thuật toán dùng cấu hình mặc định."));
    a.params.forEach(p=>{
      const id="ts-"+p.id, hint=id+"-goi-y";
      const field=el(p.type==="select"?"select":"input",null,{id,"aria-describedby":hint});
      if (p.options) p.options.forEach(v=>field.add(new Option(v,v)));
      else Object.assign(field,{type:p.type,min:p.min,max:p.max,step:p.step});
      field.value=p.default;
      panel.append(el("label",p.label,{for:id}),field,el("small",p.hint,{id:hint}));
    });
    get("lop").querySelectorAll("button").forEach(b=>{
      const key=b.dataset.layer;
      b.hidden=(["frontier","explored"].includes(key)&&!a.traceSchema.startsWith("frontier"))||(key==="belief" && a.group!=="complex");
    });
    app.renderState();app.renderTrace();app.say("Đã chọn "+a.name+". Giai đoạn 1: chưa cài thuật toán.");
  }
  function filter() {
    const list=get("chon-tt"),prev=list.value;list.replaceChildren();
    for (const a of app.algorithms.values()) if (a.group===get("nhom-tt").value && ["all",a.owner].includes(get("thanh-vien").value)) list.add(new Option(a.name+" · "+app.team[a.owner].name.split(" ").at(-1),a.id));
    if (Array.from(list.options).some(o=>o.value===prev)) list.value=prev;
    selectAlgorithm();
  }
  app.initControls=()=>{
    Object.entries(app.groups).forEach(([key,g])=>get("nhom-tt").add(new Option(g.name,key)));
    get("thanh-vien").add(new Option("Tất cả","all"));
    Object.entries(app.team).forEach(([key,m])=>get("thanh-vien").add(new Option(m.name,key)));
    get("thanh-vien").onchange=get("nhom-tt").onchange=filter;
    get("chon-tt").onchange=selectAlgorithm;
    get("toc-do").oninput=e=>get("nhan-toc-do").textContent=e.target.value+"×";
    get("reset").onclick=()=>{get("toc-do").value=1;get("nhan-toc-do").textContent="1×";selectAlgorithm();app.resetMap();};
    document.querySelector("form").onsubmit=e=>e.preventDefault();
    filter();
  };
})();
