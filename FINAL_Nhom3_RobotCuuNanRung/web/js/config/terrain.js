(() => {
  const app = RescueApp;
  // Paths share a 24-unit viewBox across the map, palette and legend.
  const entries = [
    [".","trail","Đường mòn",1,"M4 16l4-2m3-4 4-2m2 9 3-1"],
    ["f","forest","Rừng rậm",2,"m9 3-5 8h3l-4 6h12l-4-6h3zm0 14v4m8-15-3 5h2l-2 4h6l-2-4h2z"],
    ["^","hill","Dốc, đồi",3,"m2 18 7-13 4 7 3-5 6 11zm4-7 3 2 2-3"],
    ["~","stream","Suối",4,"M2 8q3-4 7 0t7 0 6 0M2 14q3-4 7 0t7 0 6 0"],
    ["#","rock","Đá, vách núi",null,"m3 17 2-7 6-5 7 3 3 10-13 2zm2-7 7 3 6-5m-6 5-4 7"],
    ["T","log","Cây đổ",null,"m3 16 13-12 5 5L8 21zm5 0 8-8m-5 1-2-4"],
    ["x","slide","Sạt lở",null,"m2 18 8-14 4 6m-7 8 6-7 3 7zm10-5 3-2 2 4-4 1z"],
    ["F","fire","Vùng cháy",null,"M12 2q3 7 6 8l1-4q8 17-7 16Q1 20 5 12l3-4q-1 6 2 6 4-5 2-12z"],
    ["?","fog","Mất tín hiệu GPS",2,"M2 7h13m-8 5h15M3 17h14m1-10h3"],
    ["B","base","Trạm cứu hộ",1,"m2 12 10-9 10 9m-17-2v11h14V10m-7 1v7m-3-4h6"],
    ["C","charge","Trạm sạc",1,"m14 2-9 12h6l-1 8 9-13h-6z"],
    ...["Ổn định","Khẩn cấp","Nguy kịch"].map((name,i)=>[String(i+1),"victim"+(i+1),name,1,"M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"]),
    ["R","robot","Robot",null,"M4 8h16v12H4zM12 8V4m-2-1h4M7 12h2m6 0h2m-8 5h6"]
  ];
  app.terrain = Object.fromEntries(entries.map(([key,id,name,cost,path])=>[key,{id,name,cost,path}]));
  app.icon = key => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("aria-hidden","true");
    svg.setAttribute("focusable","false");
    const path = document.createElementNS(ns,"path");
    path.setAttribute("d",app.terrain[key].path);
    svg.append(path);
    return svg;
  };
})();
