// home.js - Tab Khám Phá
load("config.js");

function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: HOST + "/?m_orderby=latest", script: "gen.js" },
    { title: "Truyện mới", input: HOST + "/?m_orderby=new-manga", script: "gen.js" },
    { title: "Thịnh hành", input: HOST + "/?m_orderby=trending", script: "gen.js" },
    { title: "Xem nhiều", input: HOST + "/?m_orderby=views", script: "gen.js" },
    { title: "Đánh giá cao", input: HOST + "/?m_orderby=rating", script: "gen.js" },
    { title: "A-Z", input: HOST + "/?m_orderby=alphabet", script: "gen.js" }
  ]);
}
