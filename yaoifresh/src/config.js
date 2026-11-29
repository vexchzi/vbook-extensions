var BASE = "https://yaoifresh.com";
// Không mở truyện có tag/tên liên quan trẻ vị thành niên
var BLOCKED = /shota|loli|toddler|\bchild\s*(abuse|porn)/i;

function str(x) { return x === null || x === undefined ? "" : String(x); }
function abs(u) { u = str(u); if (!u) return ""; if (/^https?:/i.test(u)) return u; if (u.indexOf("//") == 0) return "https:" + u; return BASE + (u.charAt(0) == "/" ? "" : "/") + u; }
function bigCover(u) { return str(u).replace(/-\d+x\d+(\.(jpe?g|png|webp|gif))$/i, "$1"); }
function errText(e) { return str(e) + (e && e.lineNumber ? " @" + e.lineNumber : ""); }

function getDoc(url) {
  var res = fetch(url, { headers: { "Referer": BASE + "/" } });
  if (!res.ok) return { error: "HTTP " + res.status };
  return { doc: Html.parse(str(res.text())) };
}

function mangaSlug(url) { var m = /\/manga\/([a-z0-9-]+)/i.exec(str(url)); return m ? m[1] : ""; }

// Đọc danh sách truyện ở mọi dạng thẻ của theme init-manga
function parseCards(doc) {
  var out = [], seen = {};
  var sel = [".manga-item-details", ".manga-item-grid", "article"];
  for (var s = 0; s < sel.length; s++) {
    var cards = doc.select(sel[s]);
    for (var i = 0; i < cards.size(); i++) {
      var c = cards.get(i);
      var a = c.select("h2 a[href*='/manga/'], h3 a[href*='/manga/']").first();
      if (!a) a = c.select("a[href*='/manga/']").first();
      if (!a) continue;
      var link = a.attr("href");
      if (/\/chapter[-\/]/.test(link) || !mangaSlug(link)) continue;
      link = BASE + "/manga/" + mangaSlug(link) + "/";
      if (seen[link]) continue;
      var img = c.select("img").first();
      var name = a.text().trim();
      if (!name && img) name = img.attr("alt").replace(/^(Cover image of|Illustration:)\s*/i, "");
      var gen = [];
      var ga = c.select("a[href*='/genre/']");
      for (var g = 0; g < ga.size() && g < 3; g++) gen.push(ga.get(g).text().trim());
      if (BLOCKED.test(name + " " + gen.join(" "))) continue;
      seen[link] = 1;
      out.push({ name: name, link: link, cover: img ? bigCover(img.attr("data-src") || img.attr("src")) : "", description: gen.join(", "), host: BASE });
    }
    if (out.length) break;
  }
  return out;
}

function hasNext(doc) { return doc.select("a[aria-label='Next page'], .uk-pagination a[href*='/page/']").size() > 0; }
