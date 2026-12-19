(() => {
  const app=RescueApp;
  function run(problem) {
    const start=performance.now(), {cells,columns,base,robot,energy}=problem;
    const victims=cells.flatMap((c,i)=>/^[123]$/.test(c)?[i]:[]);
    if(victims.length>10) return {status:"limit",trace:[],message:"Belief-state giới hạn 10 nạn nhân."};
    const mask=(1<<victims.length)-1;
    const initial=cells.flatMap((c,pos)=>app.terrain[c].cost?[{pos,energy,mask}]:[]);
    const key=s=>[s.pos,s.energy,s.mask].join(",");
    const canonical=states=>[...new Map(states.map(s=>[key(s),s])).values()].sort((a,b)=>key(a).localeCompare(key(b)));
    const beliefKey=states=>states.map(key).join("|");
    const label=states=>"{"+states.slice(0,12).map(s=>{
      const left=victims.flatMap((_,i)=>s.mask&(1<<i)?["v"+(i+1)]:[]).join(",")||"∅";
      return "("+(Math.floor(s.pos/columns)+1)+","+(s.pos%columns+1)+"; E="+s.energy+"; V="+left+")";
    }).join("; ")+(states.length>12?"; …":"")+"} · "+states.length+" trạng thái";
    const moves={Lên:[-1,0],Xuống:[1,0],Trái:[0,-1],Phải:[0,1]};
    function transition(state,action) {
      if(action==="Cứu") {
        const i=victims.indexOf(state.pos);
        return i<0?state:{...state,mask:state.mask&~(1<<i)};
      }
      if(action==="Sạc") return cells[state.pos]==="C"?{...state,energy}:state;
      const [dr,dc]=moves[action], r=Math.floor(state.pos/columns)+dr, c=state.pos%columns+dc;
      if(r<0||c<0||c>=columns||r>=cells.length/columns)return state;
      const pos=r*columns+c,cost=app.terrain[cells[pos]].cost;
      if(!cost||state.energy<cost)return state;
      return {...state,pos,energy:state.energy-cost};
    }
    const root={states:canonical(initial),parent:null,action:null};
    const queue=[root],seen=new Set([beliefKey(root.states)]),trace=[];
    let head=0;
    while(head<queue.length) {
      if(head>=2500||performance.now()-start>3000)return {status:"limit",trace,expanded:head,message:"Đạt giới hạn belief-state. Thử bản đồ nhỏ hoặc giảm vật cản.",ms:performance.now()-start};
      const node=queue[head++];
      if(node.states.every(s=>s.pos===base&&s.mask===0)) {
        const actions=[];
        for(let n=node;n.parent;n=n.parent)actions.push(n.action);
        actions.reverse();
        let actual={pos:robot,energy,mask},cost=0;
        const path=[{state:actual,action:"Bắt đầu",cost}];
        for(const action of actions) {
          const next=transition(actual,action);
          if(next.pos!==actual.pos) cost+=app.terrain[cells[next.pos]].cost;
          else cost++;
          actual=next;
          path.push({state:actual,action,cost});
        }
        return {status:"success",path,cost,expanded:head,trace,victims,ms:performance.now()-start,message:"Chuỗi hành động đạt đích từ mọi vị trí ban đầu có thể."};
      }
      for(const action of ["Lên","Xuống","Trái","Phải","Cứu","Sạc"]) {
        const next=canonical(node.states.map(s=>transition(s,action))), k=beliefKey(next);
        if(trace.length<200)trace.push([head,label(node.states),action,label(next),next.every(s=>s.pos===base&&s.mask===0)?"Có":"Chưa"]);
        if(seen.has(k)) continue;
        seen.add(k);queue.push({states:next,parent:node,action});
      }
    }
    return {status:"failure",trace,expanded:head,ms:performance.now()-start,message:"Không có kế hoạch chung trong mô hình đã chọn."};
  }
  const algorithm=app.algorithms.get("belief");
  algorithm.run=run;
  algorithm.status="xong";
  algorithm.objective="BFS tìm chuỗi hành động chung đưa mọi trạng thái có thể về đích. Belief ban đầu gồm mọi ô đi được.";
})();
