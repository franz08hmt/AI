(() => {
  const app=RescueApp;
  function run(problem,params) {
    const start=performance.now(),{cells,columns,base,robot,energy}=problem;
    const victims=cells.flatMap((c,i)=>/^[123]$/.test(c)?[i]:[]);
    if(victims.length>15)return {status:"limit",trace:[],message:"Alpha-Beta giới hạn 15 nạn nhân."};
    const full=(1<<victims.length)-1, trace=[];
    const directions=[[-1,0,"Lên"],[1,0,"Xuống"],[0,-1,"Trái"],[0,1,"Phải"]];
    const neighbors=pos=>directions.flatMap(([dr,dc,name])=>{
      const r=Math.floor(pos/columns)+dr,c=pos%columns+dc;
      return r<0||c<0||c>=columns||r>=cells.length/columns?[]:[{pos:r*columns+c,name}];
    });
    const reachable=(state,pos)=>app.terrain[cells[pos]].cost && !state.blocked.includes(pos);
    function robotMoves(state) {
      const list=neighbors(state.pos).filter(n=>reachable(state,n.pos)&&state.energy>=app.terrain[cells[n.pos]].cost).map(n=>({
        ...state,pos:n.pos,energy:state.energy-app.terrain[cells[n.pos]].cost,
        spent:state.spent+app.terrain[cells[n.pos]].cost,action:n.name
      }));
      const i=victims.indexOf(state.pos);
      if(i>=0 && (state.mask&(1<<i)))list.push({...state,mask:state.mask&~(1<<i),spent:state.spent+1,action:"Cứu"});
      if(cells[state.pos]==="C" && state.energy<energy)list.push({...state,energy,spent:state.spent+1,action:"Sạc"});
      return list;
    }
    function threats(state) {
      // The environment may fell one neighboring tree or leave the map unchanged.
      const candidates=neighbors(state.pos).filter(n=>reachable(state,n.pos)&&n.pos!==base&&n.pos!==state.pos&&!victims.includes(n.pos)&&cells[n.pos]!=="C");
      return [state,...candidates.map(n=>({...state,blocked:[...state.blocked,n.pos]}))];
    }
    function evaluate(state) {
      if(state.mask===0 && state.pos===base)return 10000-state.spent;
      const saved=victims.reduce((sum,pos,i)=>sum+((state.mask&(1<<i))?0:100*Number(cells[pos])),0);
      const remaining=victims.filter((_,i)=>state.mask&(1<<i));
      const target=remaining.length?remaining:[base];
      const distance=Math.min(...target.map(pos=>Math.abs(Math.floor(pos/columns)-Math.floor(state.pos/columns))+Math.abs(pos%columns-state.pos%columns)));
      return saved-distance*3-state.spent;
    }
    const requested=Number(params.depth), depth=Number.isInteger(requested)?Math.min(4,Math.max(1,requested)):2;
    let expanded=0,limited=false;
    function search(state,remaining,max,alpha,beta) {
      if(++expanded>10000||performance.now()-start>2000){limited=true;return {value:evaluate(state)};}
      if(remaining===0||(state.mask===0&&state.pos===base))return {value:evaluate(state)};
      const children=max?robotMoves(state):threats(state);
      if(!children.length)return {value:evaluate(state)-50};
      let best=max?-Infinity:Infinity,chosen=null;
      for(const child of children) {
        const outcome=search(child,remaining-1,!max,alpha,beta);
        if(max?outcome.value>best:outcome.value<best){best=outcome.value;chosen=child;}
        if(max)alpha=Math.max(alpha,best);else beta=Math.min(beta,best);
        const prune=alpha>=beta;
        if(trace.length<200)trace.push(["("+(Math.floor(child.pos/columns)+1)+","+(child.pos%columns+1)+")",max?"MAX":"MIN",remaining,String(alpha),String(beta),best,prune?"Cắt tỉa":"Xét"]);
        if(prune||limited)break;
      }
      return {value:best,chosen};
    }
    let state={pos:robot,energy,mask:full,spent:0,blocked:[],action:"Bắt đầu"};
    const path=[{state:{...state},action:state.action,cost:0}],seen=new Set();
    for(let turn=0;turn<40 && !(state.mask===0&&state.pos===base);turn++) {
      const key=[state.pos,state.energy,state.mask,state.blocked.join(",")].join("|");
      if(seen.has(key))break;
      seen.add(key);
      const choice=search(state,depth,true,-Infinity,Infinity);
      if(limited||!choice.chosen)break;
      const moved=choice.chosen;
      const worst=search(moved,Math.max(1,depth-1),false,-Infinity,Infinity);
      if(limited)break;
      state=worst.chosen||moved;
      path.push({state:{...state},action:moved.action,cost:state.spent});
    }
    const success=state.mask===0&&state.pos===base;
    return {status:success?"success":"limit",path,cost:state.spent,expanded,trace,victims,ms:performance.now()-start,objective:{name:"Eval",direction:"max",value:evaluate(state)},message:success?"Robot cứu hết và về trạm.":"Chưa hoàn thành nhiệm vụ trong giới hạn hoặc bị lặp. Có thể xem các bước đã chọn."};
  }
  const algorithm=app.algorithms.get("alpha-beta");
  algorithm.run=run;
  algorithm.status="xong";
  algorithm.objective="MAX chọn hành động, MIN chọn giữ nguyên hoặc đặt cây đổ gần robot. Cắt ở độ sâu chọn và đánh giá bằng Eval.";
})();
