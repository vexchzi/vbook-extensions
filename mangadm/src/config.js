// config.js - MangaDM (blog WordPress, nhóm tự soạn mục lục bằng tay)
//   Danh sách truyện : trang chủ (và /2020/08/30/manhwa-2/) - bộ sưu tập figure.wp-block-image
//                      mỗi figure: <a><img bìa></a> + <figcaption> tên truyện <br> chương mới nhất
//   Trang truyện     : 1 bài viết, link chương là nhãn ngắn: 01, 22a, b (= 22b), Xmas Special, ONESHOT...
//   Link rút gọn     : /thuc, /Thuc01... tự chuyển hướng tới bài /YYYY/MM/DD/slug/
//   Chương           : ảnh trong .entry-content (thường là vài dải ảnh dài)

var HOST = "https://mangadm.me";

function str(x) { return x === null || x === undefined ? "" : String(x); }

// Chuẩn hoá link: "MangaDM.me/Desire", "https://MangaDM.me/x", "/x" -> "https://mangadm.me/x"
function fixUrl(u) {
  u = str(u).trim();
  if (!u) return "";
  u = u.replace(/^(https?:\/\/)?(www\.)?mangadm\.me/i, HOST);
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.indexOf("http") === 0) return u;
  return HOST + (u.charAt(0) === "/" ? "" : "/") + u;
}

function isInternal(u) {
  return /^https?:\/\/(www\.)?mangadm\.me\//i.test(u);
}

function imgSrc(img) {
  if (!img) return "";
  var keys = ["data-src", "data-lazy-src", "src"];
  for (var i = 0; i < keys.length; i++) {
    var v = str(img.attr(keys[i])).trim();
    if (v && v.indexOf("data:") !== 0) return fixUrl(v);
  }
  return "";
}

// Bỏ dấu, chữ thường - dùng cho tìm kiếm
function normalize(s) {
  s = str(s).toLowerCase();
  s = s.replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, "a").replace(/[èéẹẻẽêềếệểễ]/g, "e").replace(/[ìíịỉĩ]/g, "i")
    .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, "o").replace(/[ùúụủũưừứựửữ]/g, "u").replace(/[ỳýỵỷỹ]/g, "y").replace(/đ/g, "d");
  return s.replace(/\s+/g, " ").trim();
}

// Đọc bộ sưu tập truyện trên 1 trang mục lục
function parseGallery(doc) {
  var result = [];
  var seen = {};
  var figs = doc.select(".entry-content figure.wp-block-image");
  for (var i = 0; i < figs.size(); i++) {
    var f = figs.get(i);
    var cap = f.select("figcaption").first();
    if (!cap) continue;
    var capA = cap.select("a").first();
    var imgA = f.select("a").first();
    var link = fixUrl(capA ? capA.attr("href") : (imgA ? imgA.attr("href") : ""));
    if (!link || !isInternal(link)) continue;

    // Dòng đầu của chú thích = tên truyện, phần còn lại = chương mới nhất
    var lines = str(cap.html()).split(/<br\s*\/?>/i);
    var name = "", desc = [];
    for (var k = 0; k < lines.length; k++) {
      var t = lines[k].replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ")
        .replace(/&#8211;/g, "–").replace(/&#8217;/g, "’").replace(/\s+/g, " ").trim();
      if (!t) continue;
      if (!name) name = t; else desc.push(t);
    }
    if (!name) continue;
    var key = normalize(name);
    if (seen[key]) continue;
    seen[key] = true;
    result.push({
      name: name,
      link: link,
      cover: imgSrc(f.select("img").first()),
      description: desc.join(" • "),
      host: HOST
    });
  }
  return result;
}
