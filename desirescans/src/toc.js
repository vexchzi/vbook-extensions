// toc.js - Mục lục (cũ -> mới)  [v4: đọc nhanh bằng regex + tự báo lỗi]
// Trang truyện ~500KB nên KHÔNG parse cả DOM: tìm link chương trực tiếp trong HTML.
// Mỗi chương nằm trong 1 khối data-chapter-row; khối có chữ "Locked" = chương trả phí -> 🔒.
// Nếu có lỗi, trả về 1 dòng "⚠ Lỗi: ..." để thấy được nguyên nhân ngay trong app.
load("config.js");

function stripTags(s) {
  return String(s).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
}

function readHtml(html, slugPath, result, seen) {
  var added = 0;
  var blocks = html.split("data-chapter-row");
  for (var b = 1; b < blocks.length; b++) {               // blocks[0] là phần trước hàng chương đầu tiên
    var block = blocks[b];
    var re = /<a[^>]*href="([^"]*\/chapter\/[^"?#]+)[^"]*"[^>]*>([\s\S]*?)<\/a>/g;
    var m;
    while ((m = re.exec(block)) !== null) {
      if (m[1].indexOf(slugPath + "/chapter/") < 0) continue;
      var name = stripTags(m[2]);
      if (!name) continue;
      var chUrl = cleanUrl(m[1]);
      if (seen[chUrl]) break;
      seen[chUrl] = true;
      var locked = block.indexOf("Locked") >= 0;
      result.push({ name: (locked ? "🔒 " : "") + name, url: chUrl, host: HOST });
      added++;
      break;                                               // mỗi khối chỉ 1 chương
    }
  }
  return added;
}

function execute(url) {
  var step = "bắt đầu";
  try {
    url = cleanUrl(url);
    var slugPath = url.substring(url.indexOf("/series/comic/"));
    var result = [];
    var seen = {};

    for (var page = 1; page <= 30; page++) {
      step = "tải trang " + page;
      var response = fetch(page > 1 ? url + "?page=" + page : url);
      if (!response.ok) {
        if (page === 1) return debugItem(url, "HTTP " + response.status + " khi tải trang truyện");
        break;
      }
      step = "đọc trang " + page;
      var html = String(response.text());
      var added = readHtml(html, slugPath, result, seen);
      if (added === 0) {
        if (page === 1) return debugItem(url, "Không thấy chương nào (HTML dài " + html.length + " ký tự)");
        break;
      }
      if (html.indexOf("?page=" + (page + 1) + "\"") < 0) break; // không có link sang trang mục lục kế
    }

    step = "sắp xếp";
    result.sort(function (x, y) {
      var a = parseFloat(x.url.substring(x.url.lastIndexOf("/") + 1));
      var c = parseFloat(y.url.substring(y.url.lastIndexOf("/") + 1));
      if (isNaN(a) || isNaN(c)) return 0;
      return a - c;
    });
    return Response.success(result);
  } catch (e) {
    return debugItem(url, String(e) + " (bước: " + step + ")");
  }
}

function debugItem(url, msg) {
  return Response.success([{ name: "⚠ Lỗi: " + msg, url: String(url), host: HOST }]);
}
