load("config.js");

function execute(url) {
  url = absUrl(url).split("?")[0].replace(/\/+$/, "");
  try {
    var r = getDoc(url);
    if (r.error) return Response.success([{ name: "⚠ " + r.error, url: url, host: HOST }]);
    var slug = url.substring(url.lastIndexOf("/") + 1);
    var as = r.doc.select("a[href*='/truyen-tranh/" + slug + "/']");
    var list = [];
    var seen = {};
    for (var i = as.size() - 1; i >= 0; i--) {
      var a = as.get(i);
      var href = absUrl(a.attr("href")).split("?")[0].split("#")[0];
      var name = str(a.text()).replace(/\s+/g, " ").trim();
      if (!/\/chapter-[^\/]+$/.test(href) || seen[href]) continue;
      if (!name || /trước|tháng|năm|^\d{1,2}\/\d{1,2}\/\d{4}$|Đọc từ đầu|Đọc tập mới/i.test(name)) continue;
      seen[href] = true;
      list.push({ name: name, url: href, host: HOST });
    }
    if (!list.length) list.push({ name: "⚠ Không thấy chương", url: url, host: HOST });
    return Response.success(list);
  } catch (e) {
    return Response.success([{ name: "⚠ " + errText(e), url: url, host: HOST }]);
  }
}
