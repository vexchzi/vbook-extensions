// Ảnh: đổi link thumbnail (…/galleries/<media>/<n>t.<ext>) sang ảnh gốc ở máy chủ i*.nhentai.net
load("config.js");

function execute(url) {
  var id = galleryId(url);
  var res = fetch(HOST + "/g/" + id + "/", { headers: { "User-Agent": UserAgent.chrome() } });
  if (!res.ok) return Response.error("nHentai trả lỗi " + res.status);
  var doc = res.html();

  var names = [];
  var tl = doc.select("#tags a.tag .name");
  for (var i = 0; i < tl.size(); i++) names.push(str(tl.get(i).text()));
  if (blockedTagsIn(names).length) return Response.error("Plugin không hỗ trợ truyện này.");

  var html = str(doc.html());
  var ms = /media_server\s*:\s*(\d+)/.exec(html);
  var server = ms ? ms[1] : "";

  var data = [];
  var imgs = doc.select("#thumbnail-container img");
  for (var j = 0; j < imgs.size(); j++) {
    var e = imgs.get(j);
    var src = str(e.attr("data-src")) || str(e.attr("src"));
    var m = /\/\/t(\d*)\.nhentai\.net\/galleries\/(\d+)\/(\d+)t\.([a-z]+)(\.[a-z]+)?/.exec(src);
    if (!m) continue;
    var host = "i" + (server || m[1] || "") + ".nhentai.net";
    data.push("https://" + host + "/galleries/" + m[2] + "/" + m[3] + "." + m[4]);
  }
  if (data.length == 0) return Response.error("Không tìm thấy ảnh");
  return Response.success(data);
}
