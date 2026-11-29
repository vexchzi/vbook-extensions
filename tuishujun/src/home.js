load("config.js");

function execute() {
  return Response.success([
    { title: "古代纯爱 cổ đại (đọc được)", input: libInput(25, true), script: "gen.js" },
    { title: "现代纯爱 hiện đại (đọc được)", input: libInput(26, true), script: "gen.js" },
    { title: "幻想纯爱 huyễn tưởng (đọc được)", input: libInput(27, true), script: "gen.js" },
    { title: "古代纯爱 đã hoàn (đọc được)", input: libInput(25, true).replace("update_type=0", "update_type=5"), script: "gen.js" },
    { title: "现代纯爱 đã hoàn (đọc được)", input: libInput(26, true).replace("update_type=0", "update_type=5"), script: "gen.js" },
    { title: "Tấn Giang 古代纯爱 (chỉ thông tin)", input: libInput(25, false).replace("source=0", "source=2"), script: "gen.js" },
    { title: "Tấn Giang 现代纯爱 (chỉ thông tin)", input: libInput(26, false).replace("source=0", "source=2"), script: "gen.js" }
  ]);
}
