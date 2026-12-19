(() => {
  const app = RescueApp;
  // A state contains only the changing position, battery and unrescued victims.
  function solve(problem, params, useHeuristic) {
    const {cells, columns, base, robot, energy} = problem;
    const victims = cells.map((cell, i) => /^[123]$/.test(cell) ? i : -1).filter(i => i >= 0);
    if (victims.length > 15) return {status:"limit", trace:[], message:"Tối đa 15 nạn nhân để giới hạn không gian trạng thái."};
    const all = (1 << victims.length) - 1;
    const distance = (a,b) => Math.abs(Math.floor(a/columns)-Math.floor(b/columns)) + Math.abs(a%columns-b%columns);
    const heuristic = state => {
      if (!useHeuristic || params.heuristic === "h(n) = 0") return 0;
      const left = victims.filter((_,i) => state.mask & (1 << i));
      return left.length ? Math.max(...left.map(v => distance(state.pos,v)+distance(v,base))) : distance(state.pos,base);
    };
    const key = s => [s.pos,s.energy,s.mask].join(",");
    const label = n => {
      const s=n.state;
      const left=victims.flatMap((pos,i)=>s.mask&(1<<i)?["v"+(i+1)]:[]).join(",")||"∅";
      return "("+(Math.floor(s.pos/columns)+1)+","+(s.pos%columns+1)+") E="+s.energy+" V={"+left+"} g="+n.g+(useHeuristic?" h="+n.h+" f="+(n.g+n.h):"");
    };
    const root={state:{pos:robot,energy,mask:all},g:0,parent:null,action:"Bắt đầu",order:0};
    root.h=heuristic(root.state);
    let serial=1, expanded=0;
    const frontier=new Map([[key(root.state),root]]), explored=new Map(), trace=[];
    const started=performance.now();
    function snapshot(node) {
      if(trace.length>=200)return;
      const ordered=[...frontier.values()].sort((a,b)=>(a.g+a.h)-(b.g+b.h)||a.order-b.order);
      const f=ordered.slice(0,20).map(label).join("; ") || "∅";
      const e=[...explored.values()].slice(-20).join("; ") || "∅";
      trace.push([trace.length+1,label(node),f+(ordered.length>20?" …":""),e+(explored.size>20?" …":"")]);
    }
    while (frontier.size) {
      const sorted=[...frontier.values()].sort((a,b)=>(a.g+a.h)-(b.g+b.h)||a.order-b.order);
      const node=sorted[0], state=node.state;
      frontier.delete(key(state));
      if (state.mask===0 && state.pos===base) {
        snapshot(node);
        const path=[];
        for(let n=node;n;n=n.parent) path.push({state:n.state,action:n.action,cost:n.g});
        return {status:"success",path:path.reverse(),cost:node.g,expanded,trace,ms:performance.now()-started,victims};
      }
      if (expanded >= (params.nodeLimit || 15000) || performance.now()-started>(params.timeLimit || 3000)) return {status:"limit",expanded,trace,message:"Đạt giới hạn tìm kiếm.",ms:performance.now()-started};
      explored.set(key(state),label(node)); expanded++;
      const r=Math.floor(state.pos/columns), c=state.pos%columns;
      const moves=[[-1,0,"Lên"],[1,0,"Xuống"],[0,-1,"Trái"],[0,1,"Phải"]];
      const candidates=[];
      for(const [dr,dc,action] of moves) {
        const nr=r+dr,nc=c+dc;
        if(nr<0 || nc<0 || nc>=columns || nr>=cells.length/columns) continue;
        const pos=nr*columns+nc, terrain=app.terrain[cells[pos]];
        if(!terrain.cost || state.energy<terrain.cost) continue;
        const risk=moves.some(([yr,yc]) => {
          const ar=nr+yr, ac=nc+yc;
          return ar>=0 && ac>=0 && ac<columns && ar<cells.length/columns && ["F","x"].includes(cells[ar*columns+ac]);
        }) ? 1 : 0;
        candidates.push({state:{pos,energy:state.energy-terrain.cost,mask:state.mask},action,cost:terrain.cost+risk});
      }
      const vi=victims.indexOf(state.pos);
      const nextVictim=params.order?.find(index => state.mask & (1<<index));
      if(vi>=0 && (state.mask & (1<<vi)) && (!params.order || vi===nextVictim)) candidates.push({state:{...state,mask:state.mask & ~(1<<vi)},action:"Cứu",cost:1});
      if(cells[state.pos]==="C" && state.energy<energy) candidates.push({state:{...state,energy},action:"Sạc",cost:1});
      for(const next of candidates) {
        const k=key(next.state),g=node.g+next.cost;
        if(explored.has(k)) continue;
        const previous=frontier.get(k);
        if(previous && previous.g<=g) continue;
        const child={state:next.state,g,h:heuristic(next.state),parent:node,action:next.action,order:serial++};
        frontier.set(k,child);
      }
      snapshot(node);
    }
    return {status:"failure",expanded,trace,message:"Không tìm thấy đường đi thỏa điều kiện năng lượng.",ms:performance.now()-started};
  }
  app.solveRoute=solve;
  for(const id of ["ucs","astar"]) {
    const algorithm=app.algorithms.get(id);
    algorithm.status="xong";
    algorithm.run=(problem,params)=>solve(problem,params,id==="astar");
  }
})();
