(() => {
  const app=RescueApp,{byId:get,element:el}=app;
  let result=null, timer=null, step=0;
  const buttons=Array.from(document.querySelectorAll('button[aria-describedby="gd"]'));
  function stop() { clearInterval(timer); timer=null; }
  function clearResult() {
    stop(); result=null; step=0;
    buttons[1].disabled=buttons[2].disabled=buttons[3].disabled=true;
    app.clearPlayback?.();
  }
  app.invalidateResult=()=>{
    clearResult();
    if(app.selected){app.renderTrace();app.renderState();}
  };
  function advance() {
    if (!result || step>=result.path.length-1) {stop(); return;}
    const item=result.path[++step];
    app.showState(item.state,result.victims);
    const problem=app.getProblem();
    const values=get("trang-thai").querySelectorAll("dd");
    values[0].textContent="("+(Math.floor(item.state.pos/problem.columns)+1)+", "+(item.state.pos%problem.columns+1)+")";
    values[1].textContent=item.state.energy+" / "+problem.energy;
    const meter=el("meter",null,{min:0,max:problem.energy,low:problem.energy*.2,high:problem.energy*.6,optimum:problem.energy,value:item.state.energy,"aria-label":"Năng lượng còn lại"});
    values[1].append(meter);
    values[2].textContent=result.victims.filter((_,i)=>item.state.mask & (1<<i)).length+" nạn nhân";
    values[3].textContent=step;
    const people=document.querySelector(".victims");
    if(people) {
      people.replaceChildren();
      result.victims.forEach((pos,i)=>{
        if(!(item.state.mask & (1<<i))) return;
        const cell=problem.cells[pos];
        people.append(el("li",cell+" · "+app.terrain[cell].name+" ("+(Math.floor(pos/problem.columns)+1)+", "+(pos%problem.columns+1)+")"));
      });
    }
    const before=result.path[step-1].state.blocked||[], after=item.state.blocked||[];
    const fallen=after.find(pos=>!before.includes(pos));
    const hazard=fallen===undefined?"":" · cây đổ tại ("+(Math.floor(fallen/problem.columns)+1)+", "+(fallen%problem.columns+1)+")";
    app.say("Bước "+step+": "+item.action+" · pin "+item.state.energy+" · chi phí "+item.cost+hazard);
    if(step===result.path.length-1) stop();
  }
  buttons[0].onclick=()=>{
    clearResult();
    for(const input of get("tham-so").querySelectorAll("input,select")) {
      if(!input.reportValidity())return;
    }
    app.renderState();
    const params=Object.fromEntries(app.selected.params.map(p=>[p.id,get("ts-"+p.id).value]));
    const problem=app.getProblem();
    app.showPosition(problem.robot);
    result=app.selected.run(problem,params);
    const body=get("dong");body.replaceChildren();
    result.trace.forEach(row=>{const tr=el("tr");row.forEach(value=>tr.append(el("td",String(value))));body.append(tr);});
    if(!result.trace.length){const tr=el("tr");tr.append(el("td","Không có bước mở rộng",{colspan:get("cot").querySelectorAll("th").length}));body.append(tr);}
    const outputs=get("chi-so").querySelectorAll("output");
    const rescued=result.path?result.victims.length-result.victims.filter((_,i)=>result.path.at(-1).state.mask&(1<<i)).length:"—";
    const used=result.path?result.path.slice(1).reduce((sum,item,i)=>sum+Math.max(0,result.path[i].state.energy-item.state.energy),0):"—";
    [result.expanded??"—",result.cost??"—",result.path?result.path.length-1:"—",used,rescued,Math.round(result.ms??0),({success:"Success",failure:"Failure",limit:"Đạt giới hạn",stuck:"Stuck"})[result.status]||result.status].forEach((value,i)=>outputs[i].textContent=value);
    if(result.path?.length>1) buttons[1].disabled=buttons[2].disabled=buttons[3].disabled=false;
    get("cong-thuc").nextElementSibling.textContent=app.selected.objective+(result.objective?" Giá trị "+result.objective.name+" = "+result.objective.value+".":"");
    app.say(result.message || (result.status==="success"?"Tìm thấy lời giải. Chọn Chạy robot hoặc Từng bước.":"Chưa tìm được lời giải."));
  };
  buttons[1].onclick=()=>{stop();timer=setInterval(advance,800/Number(get("toc-do").value));};
  buttons[2].onclick=()=>{stop();advance();};
  buttons[3].onclick=stop;
  function selectAlgorithm() {
    clearResult();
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
      field.onchange=()=>app.invalidateResult();
      panel.append(el("label",p.label,{for:id}),field,el("small",p.hint,{id:hint}));
    });
    get("lop").querySelectorAll("button").forEach(b=>{
      const key=b.dataset.layer;
      b.hidden=(["frontier","explored"].includes(key)&&!a.traceSchema.startsWith("frontier"))||(key==="belief" && a.group!=="complex");
    });
    buttons[0].disabled=typeof a.run!=="function";
    get("gd").textContent=a.run?"Chọn bản đồ rồi tìm lời giải. Bảng chạy lưu tối đa 200 bước, mỗi danh sách tối đa 20 nút.":"Thuật toán này chưa được cài.";
    app.renderState();app.renderTrace();app.say("Đã chọn "+a.name+".");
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
