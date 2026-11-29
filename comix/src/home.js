load("config.js");

function execute() {
  return Response.success([
    { title: "BL mới cập nhật", input: browseUrl(BL, ""), script: "gen.js" },
    { title: "BL theo dõi nhiều", input: browseUrl(BL, "&sort=follows_total:desc"), script: "gen.js" },
    { title: "BL điểm cao", input: browseUrl(BL, "&sort=score:desc"), script: "gen.js" },
    { title: "BL hot 7 ngày", input: browseUrl(BL, "&sort=views_7d:desc"), script: "gen.js" },
    { title: "BL mới đăng", input: browseUrl(BL, "&sort=created_at:desc"), script: "gen.js" },
    { title: "BL Manhwa", input: browseUrl(BL, "&types=manhwa"), script: "gen.js" },
    { title: "BL Manhua", input: browseUrl(BL, "&types=manhua"), script: "gen.js" },
    { title: "BL Manga", input: browseUrl(BL, "&types=manga"), script: "gen.js" },
    { title: "Tất cả mới cập nhật", input: browseUrl("", ""), script: "gen.js" }
  ]);
}
