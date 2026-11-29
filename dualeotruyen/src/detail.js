load("config.js");

function execute2(url) {
  url = absUrl(url).split("?")[0].replace(/\/+$/, "");
  var r = getDoc(url);
  if (r.error) return Response.error(r.error);
  var doc = r.doc;
  STAGE = "d-h1";
  var h1 = doc.select("main h1").first();
  if (!h1) h1 = doc.select("h1").first();
  var name = h1 ? str(h1.text()).trim() : "";
  if (!name) return Response.error("Không đọc được trang truyện");

  STAGE = "d-cover";
  var cover = "";
  var imgs = doc.select("main img");
  for (var i = 0; i < imgs.size(); i++) {
    if (str(imgs.get(i).attr("alt")).trim() == name) { cover = imgUrl(imgs.get(i)); break; }
  }
  if (!cover) cover = str(doc.select("meta[property='og:image']").attr("content"));

  STAGE = "d-genre";
  var genres = [];
  var seenG = {};
  var gl = doc.select("main a[href*='/the-loai/']");
  for (var g = 0; g < gl.size(); g++) {
    var gh = absUrl(gl.get(g).attr("href"));
    var gt = str(gl.get(g).text()).trim();
    if (!gt || seenG[gh]) continue;
    seenG[gh] = true;
    genres.push({ title: gt, input: gh, script: "gen.js" });
  }

  STAGE = "d-info";
  var info = [];
  var desc = [];
  var seenTxt = {};
  var nodes = doc.select("main p, main div");
  for (var k = 0; k < nodes.size(); k++) {
    var el = nodes.get(k);
    if (el.select("p, div, ul, h1, img").size() > 0) continue;
    var t = str(el.text()).replace(/\s+/g, " ").trim();
    if (!t || seenTxt[t]) continue;
    seenTxt[t] = true;
    if (/^(Tên Khác|Nhóm dịch|Tình tr[aạ]ng|Cập nhật|Lượt xem|Lượt theo dõi|Tác giả)\s*:/i.test(t)) info.push(t);
    else if (t.length > 60 && !/Đọc từ đầu|Theo dõi|Báo lỗi|đăng nhập|Trả lời·/i.test(t) && desc.length < 6 && info.length > 0) desc.push(t);
  }
  var group = doc.select("main a[href*='nhom-dich']").first();
  var status = "";
  for (var s = 0; s < info.length; s++) if (/^Tình tr/i.test(info[s])) status = info[s];

  STAGE = "d-done";
  return Response.success({
    name: name,
    cover: cover,
    host: HOST,
    author: group ? str(group.text()).trim() : "",
    description: desc.join("<br>"),
    detail: info.join("<br>"),
    ongoing: !/hoàn thành|full|kết thúc/i.test(status),
    genres: genres
  });
}

function execute(a, b) {
  try { return execute2(a, b); } catch (e) { return Response.error(errText(e)); }
}
