// home.js - Tab Khám Phá (chỉ novel)
load("config.js");

function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: novelSearchUrl("", "&m_orderby=latest"), script: "gen.js" },
    { title: "Novel mới", input: novelSearchUrl("", "&m_orderby=new-manga"), script: "gen.js" },
    { title: "Xem nhiều", input: novelSearchUrl("", "&m_orderby=views"), script: "gen.js" },
    { title: "Đánh giá cao", input: novelSearchUrl("", "&m_orderby=rating"), script: "gen.js" },
    { title: "Đã hoàn", input: novelSearchUrl("", "&genre%5B%5D=da-hoan&op=1"), script: "gen.js" },
    { title: "A-Z", input: novelSearchUrl("", "&m_orderby=alphabet"), script: "gen.js" }
  ]);
}
