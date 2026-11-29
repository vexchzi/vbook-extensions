load("config.js");

function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: HOST + "/truyen-moi-cap-nhat", script: "gen.js" },
    { title: "BoyLove", input: HOST + "/the-loai/boylove", script: "gen.js" },
    { title: "Đam Mỹ", input: HOST + "/the-loai/dam-my", script: "gen.js" },
    { title: "Truyện Hot", input: HOST + "/truyen-tranh-hot", script: "gen.js" },
    { title: "Truyện mới", input: HOST + "/truyen-tranh-moi", script: "gen.js" },
    { title: "Truyện Full", input: HOST + "/truyen-hoan-thanh", script: "gen.js" },
    { title: "Top tuần", input: HOST + "/top-tuan", script: "gen.js" },
    { title: "Top tháng", input: HOST + "/top-thang", script: "gen.js" }
  ]);
}
