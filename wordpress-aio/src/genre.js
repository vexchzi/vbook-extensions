load("config.js");

function execute() {
  var list = [];
  for (var i = 0; i < BLOGS.length; i++) {
    list.push({ title: BLOGS[i][0] + " · mới cập nhật", input: "recent:" + BLOGS[i][1], script: "gen.js" });
    list.push({ title: BLOGS[i][0] + " · chuyên mục", input: "cats:" + BLOGS[i][1], script: "gen.js" });
    list.push({ title: BLOGS[i][0] + " · trang mục lục", input: "pages:" + BLOGS[i][1], script: "gen.js" });
  }
  return Response.success(list);
}
