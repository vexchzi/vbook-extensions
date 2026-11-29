// Ảnh chương (v7): link ảnh do script của trang tự hiện ra khi đọc,
// nên mở trang bằng trình duyệt trong vBook, cuộn dần xuống rồi lấy src của ảnh đã hiện.
// Không giải mã link ảnh trong plugin.
load("config.js");

function collect(html) {
  var tags = html.match(/<img\b[^>]*>/gi) || [];
  var total = 0, out = [], seen = {};
  for (var i = 0; i < tags.length; i++) {
    if (!/alt\s*=\s*["'][^"']*Đọc truyện/i.test(tags[i])) continue;
    total++;
    var m = /\ssrc\s*=\s*["']([^"']+)["']/i.exec(tags[i]);
    if (!m) continue;
    var u = m[1].replace(/&amp;/g, "&");
    if (/^data:|\/upbia\/|load(ing)?\.gif/i.test(u)) continue;
    u = absUrl(u);
    if (seen[u]) continue;
    seen[u] = true;
    out.push(u);
  }
  return { total: total, urls: out };
}

function now() { return new Date().getTime(); }

function execute2(url) {
  STAGE = "c-browser";
  var b = Engine.newBrowser();
  try {
    b.launch(absUrl(url), 20000);
    STAGE = "c-scroll";
    var end = now() + 45000;
    var last = -1, still = 0, r = { total: 0, urls: [] };
    while (now() < end) {
      r = collect(str(b.html()));
      if (r.total > 0 && r.urls.length >= r.total) break;
      if (r.urls.length == last) still++; else still = 0;
      if (still >= 8 && r.urls.length > 0) break;
      last = r.urls.length;
      b.callJs("window.scrollBy(0, Math.max(1500, window.innerHeight * 2));", 400);
      sleep(300);
    }
    if (!r.urls.length) return Response.error("v7: trang chưa hiện ảnh (thẻ ảnh chương=" + r.total + "). Thử Tải lại hoặc mở Trang nguồn một lần.");
    return Response.success(r.urls);
  } finally {
    b.close();
  }
}

function execute(a) {
  try { return execute2(a); } catch (e) { return Response.error(errText(e)); }
}
