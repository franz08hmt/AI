(() => {
  const app=RescueApp,{byId:get,element:el}=app;
  app.say=message=>get("thong-bao").textContent=message;
  document.querySelectorAll(".model-list dd").forEach((node,index)=>{
    node.textContent=Object.values(app.problem)[index];
  });
  const head=el("thead"),header=el("tr");
  header.append(el("th","Nhóm thuật toán",{scope:"col"}));
  Object.values(app.team).forEach(m=>{
    header.append(el("th",m.name,{scope:"col"}));
    const item=el("li");item.append(el("strong",m.name),el("small","MSSV · "+m.student));get("danh-sach").append(item);
  });
  head.append(header);
  const body=el("tbody"),statuses={"chua-cai":"Chưa cài","dang-lam":"Đang làm",xong:"Xong"};
  Object.entries(app.groups).forEach(([id,g])=>{
    const row=el("tr"),card=el("article"),names=el("ul");
    row.append(el("th",g.name,{scope:"row"}));
    card.append(el("h3",g.name),el("p",g.use),el("code",g.state),el("p",g.formula),el("p",g.objective));
    Object.keys(app.team).forEach(owner=>{
      const algorithms=[...app.algorithms.values()].filter(a=>a.group===id && a.owner===owner);
      const cell=el("td");
      algorithms.forEach(a=>{
        cell.append(el("strong",a.name),el("small",statuses[a.status]+(a.studiedInClass?"":" · Chưa học trên lớp")));
        names.append(el("li",a.name+" · "+app.team[a.owner].name));
      });
      row.append(cell);
    });
    card.append(names);get("the-nhom").append(card);body.append(row);
  });
  get("phan-cong").append(head,body);
  const menu=get("menu");
  menu.onclick=()=>menu.setAttribute("aria-expanded",menu.getAttribute("aria-expanded")!=="true");
  get("muc-chinh").onclick=()=>menu.setAttribute("aria-expanded",false);
  const small=matchMedia("(max-width: 767px)");
  const stacked=matchMedia("(max-width: 1199px)");
  const workspace=document.querySelector(".workspace");
  const mapPanel=document.querySelector(".map-panel");
  const form=document.querySelector("form");
  function orderPanels(){
    if (stacked.matches) workspace.insertBefore(mapPanel,form);
    else workspace.insertBefore(form,mapPanel);
  }
  stacked.addEventListener("change",orderPanels);
  orderPanels();
  function setFields(){document.querySelectorAll(".field").forEach((node,i)=>node.open=!small.matches||i===0);}
  small.addEventListener("change",setFields);setFields();
  app.initTabs();app.initMap();app.initControls();
})();
