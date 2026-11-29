function execute() {
  return Response.success([
    { title: "BL mới cập nhật", input: "genre=Yaoi&sort=latestChapter", script: "gen.js" },
    { title: "BL phổ biến tuần", input: "genre=Yaoi&sort=popularityWeekly", script: "gen.js" },
    { title: "BL phổ biến mọi lúc", input: "genre=Yaoi&sort=popularityAll", script: "gen.js" },
    { title: "BL đánh giá cao", input: "genre=Yaoi&sort=rating", script: "gen.js" },
    { title: "BL hoàn thành", input: "genre=Yaoi&status=COMPLETED&sort=popularityAll", script: "gen.js" },
    { title: "Shounen Ai", input: "genre=Shounen%20Ai&sort=latestChapter", script: "gen.js" },
    { title: "Omegaverse", input: "genre=Omegaverse&sort=latestChapter", script: "gen.js" },
    { title: "Tất cả · mới cập nhật", input: "sort=latestChapter", script: "gen.js" },
    { title: "Tất cả · phổ biến", input: "sort=popularityAll", script: "gen.js" }
  ]);
}
