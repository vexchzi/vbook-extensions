load("config.js");

function execute() {
  return Response.success([
    { title: "Nam tần (đọc được)", input: libInput(1, 0, true), script: "gen.js" },
    { title: "Nữ tần (đọc được)", input: libInput(2, 0, true), script: "gen.js" },
    { title: "Đã hoàn (đọc được)", input: libInput(0, 0, true, "").replace("update_type=0", "update_type=5"), script: "gen.js" },
    { title: "Cập nhật 7 ngày (đọc được)", input: libInput(0, 0, true, "").replace("update_type=0", "update_type=2"), script: "gen.js" },
    { title: "Nam tần (mọi nguồn)", input: libInput(1, 0, false), script: "gen.js" },
    { title: "Nữ tần (mọi nguồn)", input: libInput(2, 0, false), script: "gen.js" }
  ]);
}
