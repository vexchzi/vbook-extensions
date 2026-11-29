load("config.js");

function execute() {
  var male = [[3, "玄幻 huyền huyễn"], [4, "奇幻 kỳ huyễn"], [5, "武侠 võ hiệp"], [6, "仙侠 tiên hiệp"], [7, "都市 đô thị"], [8, "军事 quân sự"], [9, "历史 lịch sử"], [10, "游戏 game"], [11, "体育 thể thao"], [12, "科幻 khoa huyễn"], [14, "悬疑 huyền nghi"], [15, "轻小说 light novel"], [16, "诸天无限 chư thiên vô hạn"], [17, "综合 tổng hợp"]];
  var female = [[22, "奇幻仙侠 kỳ huyễn tiên hiệp"], [18, "古代言情 cổ đại ngôn tình"], [19, "现代言情 hiện đại ngôn tình"], [20, "幻想言情 huyễn tưởng ngôn tình"], [21, "未来言情 tương lai ngôn tình"], [23, "游戏竞技 game"], [30, "女尊 nữ tôn"], [31, "无cp không CP"], [32, "悬疑 huyền nghi"], [33, "现实 hiện thực"], [34, "魔幻 ma huyễn"], [35, "短篇 truyện ngắn"]];
  var list = [];
  for (var i = 0; i < male.length; i++) list.push({ title: "[Nam] " + male[i][1], input: libInput(1, male[i][0], true), script: "gen.js" });
  for (var j = 0; j < female.length; j++) list.push({ title: "[Nữ] " + female[j][1], input: libInput(2, female[j][0], true), script: "gen.js" });
  for (var k = 0; k < male.length; k++) list.push({ title: "[Nam · mọi nguồn] " + male[k][1], input: libInput(1, male[k][0], false), script: "gen.js" });
  for (var l = 0; l < female.length; l++) list.push({ title: "[Nữ · mọi nguồn] " + female[l][1], input: libInput(2, female[l][0], false), script: "gen.js" });
  return Response.success(list);
}
