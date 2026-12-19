(() => {
  const app=RescueApp;
  function randomGenerator(seed) {
    let value=seed>>>0;
    return () => {
      value=(value+0x6d2b79f5)>>>0;
      let t=value;
      t=Math.imul(t^(t>>>15),t|1);
      t^=t+Math.imul(t^(t>>>7),t|61);
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }
  function solveOrder(problem,order) {
    return app.solveRoute(problem,{order,nodeLimit:6000,timeLimit:500},true);
  }
  function valueOf(result,problem) {
    let priorityTime=0, energy=0, movements=0;
    result.path.forEach((step,i)=>{
      if(step.action==="Cứu") priorityTime+=Number(problem.cells[step.state.pos])*i;
      if(["Lên","Xuống","Trái","Phải"].includes(step.action)) {
        movements++;
        energy+=app.terrain[problem.cells[step.state.pos]].cost;
      }
    });
    const risk=result.cost-energy-result.path.filter(s=>["Cứu","Sạc"].includes(s.action)).length;
    return -(movements+energy+risk+priorityTime);
  }
  function simulatedAnnealing(problem,params) {
    const start=performance.now();
    const victims=problem.cells.flatMap((c,i)=>/^[123]$/.test(c)?[i]:[]);
    const random=randomGenerator(Number(params.seed));
    let current=victims.map((_,i)=>i), result=solveOrder(problem,current), trace=[];
    if(result.status!=="success") return {...result,message:"Chưa tìm được tuyến ban đầu trong giới hạn. Hãy thử bản đồ nhỏ."};
    let value=valueOf(result,problem);
    const maxIterations=30, temperature=Number(params.temperature), alpha=Number(params.alpha);
    if(!Number.isFinite(temperature)||temperature<=0||!(alpha>0&&alpha<1)) return {status:"failure",trace:[],message:"T₀ phải dương và 0 < α < 1."};
    for(let t=1;t<=maxIterations;t++) {
      const T=temperature*Math.pow(alpha,t);
      if(T<0.01||current.length<2||performance.now()-start>2500) break;
      const next=current.slice(), a=Math.floor(random()*next.length);
      let b=Math.floor(random()*(next.length-1)); if(b>=a)b++;
      [next[a],next[b]]=[next[b],next[a]];
      const candidate=solveOrder(problem,next);
      if(candidate.status!=="success") {
        trace.push([t,T.toFixed(3),current.join(" → "),"Không xác định","—","—","Bỏ qua tuyến chưa tìm được"]);
        continue;
      }
      const nextValue=valueOf(candidate,problem), delta=nextValue-value;
      const probability=delta>=0?1:Math.exp(delta/T), draw=delta>=0?null:random();
      const accept=draw===null||draw<probability;
      trace.push([t,T.toFixed(3),current.join(" → ")+" (VALUE="+value+")",next.join(" → "),delta,probability.toFixed(3)+" · "+(draw===null?"—":draw.toFixed(3)),accept?"Nhận":"Giữ current"]);
      if(accept){current=next;result=candidate;value=nextValue;}
    }
    return {...result,expanded:undefined,trace,objective:{name:"VALUE",direction:"max",value},ms:performance.now()-start,message:"SA trả current sau "+trace.length+" lượt. Giới hạn 30 lượt hoặc 2,5 giây."};
  }
  function forwardChecking(problem) {
    const started=performance.now();
    const victims=problem.cells.flatMap((c,i)=>/^[123]$/.test(c)?[i]:[]);
    const levels=victims.map(pos=>Number(problem.cells[pos]));
    const trace=[], maxChecks=60;
    let tested=0, limited=false, answer=null;
    function visit(order,remaining,domains) {
      if(!remaining.length) {
        if(++tested>maxChecks || performance.now()-started>5000){limited=true;return false;}
        const result=solveOrder(problem,order);
        if(result.status==="limit") limited=true;
        if(result.status==="success"){answer=result;return true;}
        return false;
      }
      for(const candidate of remaining) {
        const slot=order.length+1,rest=remaining.filter(i=>i!==candidate);
        if(!domains[candidate].includes(slot)) continue;
        const nextDomains=domains.map(d=>d.slice());
        nextDomains[candidate]=[slot];
        for(const i of rest) {
          nextDomains[i]=nextDomains[i].filter(value=>value!==slot);
          if(levels[candidate]===1 && levels[i]===3) nextDomains[i]=nextDomains[i].filter(value=>value<slot);
          if(levels[candidate]===3 && levels[i]===1) nextDomains[i]=nextDomains[i].filter(value=>value>slot);
        }
        const violates=rest.some(i=>nextDomains[i].length===0);
        const text=rest.map(i=>"v"+(i+1)+": {"+nextDomains[i].join(", ")+"}").join("; ")||"∅";
        trace.push([slot,"Lượt "+slot,"v"+(candidate+1),text,violates?"Miền rỗng":"—",violates?"Bỏ qua":"Gán"]);
        if(!violates && visit([...order,candidate],rest,nextDomains)) return true;
        if(limited) return false;
        if(!violates) trace.push([slot,"Lượt "+slot,"v"+(candidate+1),text,"—","Quay lui"]);
      }
      return false;
    }
    const domain=victims.map((_,i)=>i+1);
    const found=visit([],victims.map((_,i)=>i),victims.map(()=>domain.slice()));
    const expanded=trace.filter(row=>row[5]==="Gán").length;
    if(found) return {...answer,expanded,trace,ms:performance.now()-started,message:"Đã tìm thấy thứ tự thỏa ưu tiên và tuyến khả thi."};
    return {status:limited?"limit":"failure",trace,expanded,ms:performance.now()-started,message:limited?"Đạt giới hạn khi kiểm tra tuyến.":"Không tìm thấy thứ tự và tuyến khả thi."};
  }
  for(const [id,run] of [["sa",simulatedAnnealing],["fc",forwardChecking]]) {
    const algorithm=app.algorithms.get(id);
    algorithm.run=run;
    algorithm.status="xong";
    if(id==="sa") algorithm.objective="Cực đại VALUE. Bước đi và thời điểm cứu tính theo số hành động, rủi ro là tổng phạt. Các trọng số bằng 1.";
    else algorithm.objective="Gán các lượt khác nhau, mức 3 trước mức 1. Kiểm tra tuyến hoàn chỉnh thỏa năng lượng và vật cản.";
  }
})();
