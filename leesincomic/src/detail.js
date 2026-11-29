// detail.js - Thông tin truyện (API get_comic, ~24KB)
load("config.js");

function parseNames(v) {
  if (!v) return [];
  if (typeof v === "object" && v.length !== undefined) return v;
  try { var a = JSON.parse(str(v)); if (a && a.length !== undefined) return a; } catch (e) {}
  return [str(v)];
}

function execute(url) {
  var slug = slugFromUrl(url);
  if (!slug) return Response.error("Link truyện không hợp lệ");
  try {
    var data = getJson(API + "?action=get_comic&slug=" + encodeURIComponent(slug));
    var c = data.comic;
    if (!c) return Response.error("Không tìm thấy truyện");

    var genres = [];
    var gs = c.genres || [];
    for (var i = 0; i < gs.length; i++) genres.push({ title: str(gs[i]), input: "genre:" + str(gs[i]), script: "gen.js" });

    var info = [];
    var other = parseNames(c.otherNames || c.other_names);
    if (other.length) info.push("Tên khác: " + other.join("; "));
    if (c.teamName || c.team_name) info.push("Nhóm dịch: " + str(c.teamName || c.team_name));
    if (c.status) info.push("Tình trạng: " + str(c.status));
    if (c.views) info.push("Lượt xem: " + str(c.views));
    info.push("Chương có 🔒 đặt mật khẩu, chỉ đọc được trên web.");

    return Response.success({
      name: str(c.title),
      cover: str(c.coverImage || c.cover_image),
      host: HOST,
      author: (c.authors || []).join(", "),
      description: str(c.summary).replace(/\n/g, "<br>"),
      detail: info.join("<br>"),
      ongoing: !isCompleted(str(c.status)),
      genres: genres
    });
  } catch (e) {
    return Response.error("Không tải được truyện: " + e);
  }
}
