(() => {
  const app = RescueApp;
  const {element:el,byId:get,terrain} = app;
  let mapIndex = 2, cells, robot, base, cursor, zoom = 1, brush = "f", startRobot, playback=null;
  const grid = get("luoi");
  const severity = key => /^[123]$/.test(key);
  const location = index => {
    const columns = app.maps[mapIndex].rows[0].length;
    return [Math.floor(index/columns)+1,index%columns+1];
  };
  function glyph(key) {
    const mark = el("span",null,{class:"glyph "+terrain[key].id});
    mark.append(app.icon(key));
    if (severity(key)) mark.append(el("b",key));
    return mark;
  }
  function describe(key) {
    if (key === "R") return "Lớp trên địa hình";
    return terrain[key].cost ? "Đi qua được · chi phí "+terrain[key].cost : "Chặn đường";
  }
  function drawCell(index) {
    let key = cells[index];
    if(playback?.blocked?.includes(index)) key="T";
    const victimIndex=playback?.victims.indexOf(index) ?? -1;
    if(victimIndex>=0 && !(playback.mask & (1<<victimIndex))) key=".";
    const cell = grid.querySelector('[data-index="'+index+'"]');
    const [r,c] = location(index);
    const label = "Hàng "+r+", cột "+c+": "+terrain[key].name+", "+describe(key)+(index===robot?", có robot":"");
    cell.className = "cell "+terrain[key].id;
    cell.setAttribute("aria-label",label);
    cell.title = label;
    cell.replaceChildren(glyph(key));
    if (index === robot) cell.append(glyph("R"));
  }
  function update() {
    const sample = app.maps[mapIndex];
    const victims = cells.flatMap((key,index)=>severity(key)?[{level:key,position:location(index)}]:[]);
    const levels = ["3","2","1"].map(k=>terrain[k].name+": "+victims.filter(v=>v.level===k).length).join(" · ");
    get("ten-ban-do").textContent = sample.name;
    get("kich-thuoc").textContent = sample.rows.length+" × "+sample.rows[0].length;
    get("chu-thich").textContent = sample.name+" · "+get("kich-thuoc").textContent+" · "+levels+" · Emax "+sample.energy;
    get("tom-tat").textContent = Object.keys(terrain).filter(k=>k!=="R").map(k=>terrain[k].name+" "+cells.filter(c=>c===k).length).join(", ")+". Trạm "+location(base)+". Nạn nhân "+victims.map(v=>v.position+" mức "+v.level).join(", ");
    app.initial = {position:location(robot),energy:sample.energy,victims};
    app.renderState();
  }
  function focusCell(index,focus=true) {
    grid.querySelector('[tabindex="0"]')?.setAttribute("tabindex","-1");
    const cell = grid.querySelector('[data-index="'+index+'"]');
    cursor = index;
    cell.tabIndex=0;
    if (focus) cell.focus({preventScroll:true});
    if (focus) cell.scrollIntoView({block:"nearest",inline:"nearest"});
  }
  function paint(index) {
    app.invalidateResult?.();
    playback=null;
    robot=startRobot;
    cells.forEach((_,i)=>drawCell(i));
    const previousRobot = robot, previousBase = base;
    if (brush==="R") {
      if (!terrain[cells[index]].cost) return app.say("Robot cần một ô đi qua được.");
      robot = index;
    } else if (brush==="B") {
      cells[base]="."; cells[index]="B"; base=index;
      if (robot===previousBase) robot=index;
    } else {
      if (index===base) return app.say("Đặt trạm cứu hộ ở ô mới trước khi tô ô này.");
      if (index===robot && !terrain[brush].cost) return app.say("Di chuyển robot trước khi đặt vật cản.");
      cells[index]=brush;
    }
    [index,previousRobot,robot,previousBase].forEach(drawCell);
    startRobot=robot;
    update();
    app.say("Đã đặt "+terrain[brush].name+" tại "+location(index).join(", ")+".");
  }
  function loadMap(index) {
    app.invalidateResult?.();
    mapIndex = Number(index);
    playback=null;
    const rows = app.maps[mapIndex].rows;
    cells=rows.join("").split(""); base=cells.indexOf("B"); robot=base; startRobot=base; zoom=1;
    grid.style.setProperty("--cols",rows[0].length);
    grid.style.setProperty("--zoom",zoom);
    grid.setAttribute("aria-rowcount",rows.length);
    grid.setAttribute("aria-colcount",rows[0].length);
    grid.replaceChildren();
    rows.forEach((row,r)=>{
      const line=el("div",null,{role:"row"});
      Array.from(row).forEach((_,c)=>line.append(el("div",null,{role:"gridcell","data-index":r*row.length+c,tabindex:-1})));
      grid.append(line);
    });
    cells.forEach((_,i)=>drawCell(i));
    focusCell(base,false); update(); app.say("Đã mở "+app.maps[mapIndex].name+".");
  }
  function init() {
    for (const [key,t] of Object.entries(terrain).sort(([a],[b])=>".f^~#TxF?BC123R".indexOf(a)-".f^~#TxF?BC123R".indexOf(b))) {
      const input=el("input",null,{type:"radio",name:"brush",id:"but-"+t.id,value:key});
      input.checked=key===brush;
      const label=el("label",null,{for:input.id,title:describe(key)});
      label.append(glyph(key),document.createTextNode(t.name));
      input.onchange=()=>{brush=key;};
      get("but").append(input,label);
      const item=el("li",null,{title:describe(key)});
      item.append(glyph(key),el("span",t.name+" · "+(t.cost??(key==="R"?"lớp trên":"chặn"))));
      get("ky-hieu").append(item);
    }
    grid.onclick=event=>{
      const cell=event.target.closest("[data-index]");
      if (cell) {focusCell(Number(cell.dataset.index));paint(cursor);}
    };
    grid.onkeydown=event=>{
      const columns=app.maps[mapIndex].rows[0].length, start=cursor-cursor%columns;
      const targets={ArrowRight:Math.min(start+columns-1,cursor+1),ArrowLeft:Math.max(start,cursor-1),ArrowDown:Math.min(cells.length-columns+cursor%columns,cursor+columns),ArrowUp:Math.max(cursor%columns,cursor-columns),Home:start,End:start+columns-1};
      if (event.key in targets) {event.preventDefault();focusCell(targets[event.key]);}
      if ([" ","Enter"].includes(event.key)) {event.preventDefault();paint(cursor);}
    };
    ["lon","nho"].forEach(id=>get(id).onclick=()=>{
      zoom=Math.max(1,Math.min(5,zoom+(id==="lon"?0.5:-0.5)));
      grid.style.setProperty("--zoom",zoom);
      app.say("Tỷ lệ bản đồ "+zoom+"×.");
    });
    get("lon").setAttribute("aria-label","Phóng to");get("nho").setAttribute("aria-label","Thu nhỏ");
    get("chu-giai").onclick=e=>{
      const list=get("ky-hieu");list.hidden=!list.hidden;e.currentTarget.setAttribute("aria-pressed",!list.hidden);
    };
    for (const [id,label] of Object.entries({frontier:"Frontier",explored:"Explored",path:"Đường lời giải",danger:"Vùng nguy hiểm",fog:"Sương mù",belief:"Belief state"})) {
      const on=["danger","fog"].includes(id);
      const button=el("button",label,{type:"button","aria-pressed":on,"data-layer":id});
      button.onclick=()=>{
        const active=button.getAttribute("aria-pressed")!=="true";
        button.setAttribute("aria-pressed",active);
        grid.classList.toggle("hide-"+id,!active);
      };
      get("lop").append(button);
    }
    app.maps.forEach((m,i)=>get("ban-do").add(new Option(m.name,i)));
    get("ban-do").value=mapIndex;
    get("ban-do").onchange=e=>loadMap(e.target.value);
    get("dat-lai").onclick=()=>loadMap(mapIndex);
    loadMap(mapIndex);
  }
  app.initMap=init;
  app.resetMap=()=>loadMap(mapIndex);
  app.getProblem=()=>({cells:cells.slice(),columns:app.maps[mapIndex].rows[0].length,base,robot:startRobot,energy:app.maps[mapIndex].energy});
  app.showPosition=pos=>{
    const old=robot;
    robot=pos;
    drawCell(old);
    drawCell(robot);
  };
  app.showState=(state,victims)=>{
    playback={mask:state.mask,victims,blocked:state.blocked||[]};
    robot=state.pos;
    cells.forEach((_,i)=>drawCell(i));
  };
  app.clearPlayback=()=>{
    if(!cells) return;
    playback=null;robot=startRobot;
    cells.forEach((_,i)=>drawCell(i));
  };
})();
