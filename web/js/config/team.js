window.RescueApp = {
  team: {
    phuc: {name: "Phạm Thiên Phúc", student: "21110075"},
    tai: {name: "Huỳnh Minh Tài", student: "22110068"},
    thai: {name: "Nguyễn Huy Thái", student: "Đang cập nhật"}
  },
  element(tag, content, attributes = {}) {
    const node = document.createElement(tag);
    if (content != null) node.textContent = content;
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  },
  byId(id) { return document.getElementById(id); }
};
