load("config.js");

function execute() {
  var list = [];
  var read = [[25, "古代纯爱 cổ đại"], [26, "现代纯爱 hiện đại"], [27, "幻想纯爱 huyễn tưởng"]];
  var all = [[25, "古代纯爱 cổ đại"], [26, "现代纯爱 hiện đại"], [27, "幻想纯爱 huyễn tưởng"], [28, "衍生纯爱 diễn sinh"]];
  for (var i = 0; i < read.length; i++) {
    list.push({ title: "[Đọc được] " + read[i][1], input: libInput(read[i][0], true), script: "gen.js" });
    list.push({ title: "[Đọc được · Hoàn] " + read[i][1], input: libInput(read[i][0], true).replace("update_type=0", "update_type=5"), script: "gen.js" });
    list.push({ title: "[Đọc được · 7 ngày] " + read[i][1], input: libInput(read[i][0], true).replace("update_type=0", "update_type=2"), script: "gen.js" });
  }
  var srcs = [[0, "Mọi nguồn"], [2, "Tấn Giang"], [12, "Phiên Gia"], [6, "Hữu Độc"], [7, "Tức Nhưỡng"]];
  for (var s = 0; s < srcs.length; s++) {
    for (var k = 0; k < all.length; k++) {
      list.push({ title: "[" + srcs[s][1] + "] " + all[k][1], input: libInput(all[k][0], false).replace("source=0", "source=" + srcs[s][0]), script: "gen.js" });
    }
  }
  return Response.success(list);
}
