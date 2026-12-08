function execute() {
  return Response.success([
    { title: "Mới cập nhật", input: "novel", script: "gen.js" },
    { title: "Lọc · mới cập nhật", input: "loc:rstf_sort=updated", script: "gen.js" },
    { title: "Lọc · mới đăng", input: "loc:rstf_sort=newest", script: "gen.js" },
    { title: "Đang ra", input: "loc:rstf_status=ongoing", script: "gen.js" },
    { title: "Hoàn thành", input: "loc:rstf_status=completed", script: "gen.js" },
    { title: "ABO", input: "loc:rstf_tags[]=256", script: "gen.js" },
    { title: "18+", input: "loc:rstf_tags[]=36", script: "gen.js" }
  ]);
}
