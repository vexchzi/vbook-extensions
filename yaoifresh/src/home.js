function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: "sort=updated", script: "gen.js" },
    { title: "Truyện mới", input: "sort=new", script: "gen.js" },
    { title: "Xem nhiều", input: "sort=views", script: "gen.js" },
    { title: "Đánh giá cao", input: "sort=rating", script: "gen.js" },
    { title: "Theo dõi nhiều", input: "sort=follow", script: "gen.js" },
    { title: "Yaoi", input: "genre[]=yaoi&sort=updated", script: "gen.js" },
    { title: "Smut", input: "genre[]=smut&sort=updated", script: "gen.js" }
  ]);
}
