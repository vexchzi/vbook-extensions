load("config.js");

function execute2(url) {
  var info = parseUrl(url);
  if (!info) return Response.error("Link không hợp lệ");
  var f = findStory(info);
  if (f.error) return Response.error(f.error);
  var s = f.story;
  var intro = s.tocItem || s.item;
  if (!intro && s.category) {
    var r = wp(info.host, "posts?categories=" + s.category.id + "&per_page=1&orderby=date&order=asc&_fields=" + POST_FIELDS);
    if (!r.error && r.data.length) intro = r.data[0];
  }
  var html = itemHtml(intro);
  var cover = firstImage(html) || str(intro && intro.jetpack_featured_media_url);
  var desc = html;
  var cut = desc.search(/m[ụu]c\s*l[ụu]c|danh sách chương/i);
  if (cut > 150) desc = desc.substring(0, cut);
  desc = desc.replace(/<img[^>]*>/gi, "").replace(/<figure[\s\S]*?<\/figure>/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<!--nextpage-->[\s\S]*$/i, "");
  if (s.tocItem && s.tocItem.id != (s.item && s.item.id) && s.item) desc = desc; // dùng giới thiệu của mục lục

  var info2 = [];
  info2.push("Blog: " + info.host);
  if (s.category) info2.push("Chuyên mục: " + decode(s.category.name) + " (" + s.category.count + " bài)");
  if (s.tocItem) info2.push("Mục lục: " + (s.links ? s.links.length : 0) + " link");
  if (s.series) info2.push("Gom theo tên: " + s.series);
  var text = stripTags(html).substring(0, 4000);
  return Response.success({
    name: s.name || info.host,
    cover: cover,
    host: "https://" + info.host,
    author: info.host.replace(/\.wordpress\.com$/, ""),
    description: desc,
    detail: info2.join("<br>"),
    ongoing: !/\b(hoàn|end|full|kết thúc|completed)\b/i.test(text),
    genres: s.category ? [{ title: decode(s.category.name), input: "cat:" + info.host + ":" + s.category.id, script: "gen.js" }] : []
  });
}

function execute(url) {
  try { return execute2(url); } catch (e) { return Response.error("Lỗi: " + e + (e && e.lineNumber ? " @" + e.lineNumber : "")); }
}
