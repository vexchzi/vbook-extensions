load("config.js");

function execute() {
  function q(t, query, sort) { return { title: t, input: searchUrl(query, sort), script: "gen.js" }; }
  return Response.success([
    q("Yaoi mới", 'tag:"yaoi"', ""),
    q("Yaoi phổ biến tuần", 'tag:"yaoi"', "popular-week"),
    q("Yaoi phổ biến nhất", 'tag:"yaoi"', "popular"),
    q("Males only", 'tag:"males only"', ""),
    q("Yaoi tiếng Anh", 'tag:"yaoi" language:"english"', ""),
    q("Mới đăng (tất cả)", "", ""),
    q("Phổ biến hôm nay", "", "popular-today")
  ]);
}
