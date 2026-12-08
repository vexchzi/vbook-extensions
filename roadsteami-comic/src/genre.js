load("config.js");
function execute() {
  var l = [];
  for (var i = 0; i < TAGS.length; i++) l.push({ title: TAGS[i][0], input: "loc:rstf_tags[]=" + TAGS[i][1], script: "gen.js" });
  return Response.success(l);
}
