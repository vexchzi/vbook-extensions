// Mã thể loại/tag đã đối chiếu trên comix.to
load("config.js");

function execute() {
  var S = "&sort=score:desc", F = "&sort=follows_total:desc";
  var list = [];
  function add(t, g, extra) { list.push({ title: t, input: browseUrl(g, extra || ""), script: "gen.js" }); }

  add("[BL] Mới cập nhật", BL);
  add("[BL] Điểm cao", BL, S);
  add("[BL] Theo dõi nhiều", BL, F);
  add("[BL] Đã hoàn", BL, "&statuses=finished" + S);
  add("[BL] Đang ra", BL, "&statuses=releasing");
  list.push({ title: "[BL] Trong sáng (Safe + Suggestive)", input: HOST + "/browse?genres_in=8&content_rating=safe,suggestive" + S, script: "gen.js" });
  list.push({ title: "[BL] 18+ (Erotica + Pornographic)", input: HOST + "/browse?genres_in=8&content_rating=erotica,pornographic", script: "gen.js" });
  add("[BL] Không Smut", BL, "&genres_ex=87268" + S);

  var tags = [
    ["Omegaverse", "98966"], ["Alpha/Omega", "109794"], ["Omega Uke", "102519"],
    ["Pheromones", "101269"], ["Manly Uke (cường thụ)", "99633"], ["Long-Haired Uke", "101354"],
    ["Kind Uke", "100554"], ["Younger Lover (niên hạ)", "101137"], ["Hidden Relationship", "103519"],
    ["Office Worker (công sở)", "98900"], ["Second Chance", "135630"]
  ];
  for (var i = 0; i < tags.length; i++) add("[BL tag] " + tags[i][0], BL + "," + tags[i][1], F);

  var genres = [
    ["Romance", "23"], ["Fantasy", "12"], ["Drama", "11"], ["Comedy", "9"], ["Historical", "14"],
    ["Psychological", "22"], ["Slice of Life", "25"], ["Mystery", "20"], ["Thriller", "28"],
    ["Tragedy", "29"], ["Action", "6"], ["Sci-Fi", "24"], ["Isekai", "16"], ["Smut", "87268"], ["Mature", "87267"]
  ];
  for (var j = 0; j < genres.length; j++) add("[BL +] " + genres[j][0], BL + "," + genres[j][1], F);

  add("[Tag] Gay Male Lead", "101335", F);
  add("[Tag] Homosexual Character/s", "102014", F);
  return Response.success(list);
}
