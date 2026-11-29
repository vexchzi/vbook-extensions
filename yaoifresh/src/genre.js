var G = [["Boys Love", "boys-love"], ["Yaoi", "yaoi"], ["Romance", "romance"], ["Drama", "drama"], ["Comedy", "comedy"],
  ["Fantasy", "fantasy"], ["Mature", "mature"], ["Adult", "adult"], ["Smut", "smut"], ["Manhwa", "manhwa"]];
function execute() {
  var l = [];
  for (var i = 0; i < G.length; i++) l.push({ title: G[i][0], input: "genre[]=" + G[i][1] + "&sort=updated", script: "gen.js" });
  l.push({ title: "Đang ra", input: "status=ongoing&sort=updated", script: "gen.js" });
  l.push({ title: "Hoàn thành", input: "status=completed&sort=updated", script: "gen.js" });
  return Response.success(l);
}
