// Lấy danh sách thể loại từ menu của trang
load("config.js");

function execute2() {
  var r = getDoc(HOST + "/");
  if (r.error) return Response.error(r.error);
  var as = r.doc.select("a[href*='/the-loai/']");
  var list = [];
  var seen = {};
  var first = [];
  for (var i = 0; i < as.size(); i++) {
    var a = as.get(i);
    var href = absUrl(a.attr("href")).split("?")[0];
    var name = str(a.text()).trim();
    if (!name || seen[href] || name.length > 30 || /^truyện tranh|^đọc truyện|full màu|hay$/i.test(name)) continue;
    seen[href] = true;
    var it = { title: name, input: href, script: "gen.js" };
    if (/boylove|đam mỹ|yaoi|bl/i.test(name)) first.push(it); else list.push(it);
  }
  return Response.success(first.concat(list));
}

function execute(a, b) {
  try { return execute2(a, b); } catch (e) { return Response.error(errText(e)); }
}
