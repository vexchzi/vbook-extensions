load("config.js");

function execute() {
  var list = [];
  for (var i = 0; i < BLOGS.length; i++) list.push({ title: BLOGS[i][0], input: "recent:" + BLOGS[i][1], script: "gen.js" });
  return Response.success(list);
}
