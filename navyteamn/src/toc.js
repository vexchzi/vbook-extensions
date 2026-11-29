// toc.js - Trả về mục lục
// url: url truyện giống detail
// Trả về: [{name, url, host}]

var HOST = "https://navyteamn.com";

function execute(url) {
  var response = fetch(url);
  if (!response.ok) {
    return Response.error("Không thể tải trang");
  }

  var doc = response.html();
  var result = [];

  // Lấy chapters từ HTML gốc
  var chapters = doc.select("a.chapter-item");
  for (var i = 0; i < chapters.size(); i++) {
    var chap = chapters.get(i);
    var chapName = "";
    var nameEl = chap.select("h3").first();
    if (nameEl) {
      chapName = nameEl.text().trim();
    }
    if (!chapName || chapName === "") {
      chapName = chap.text().trim();
    }
    var chapUrl = chap.attr("href");
    result.push({
      name: chapName,
      url: chapUrl,
      host: HOST
    });
  }

  // Lấy slug
  var slug = "";
  var renderEl = doc.select("#chapter-list-render").first();
  if (renderEl) {
    slug = renderEl.attr("data-slug");
  }

  // Load thêm chương từ API
  if (result.length >= 20 && slug && slug.length > 0) {
    var offset = 20;
    var keepGoing = true;
    var loopCount = 0;

    while (keepGoing && loopCount < 100) {
      try {
        var apiUrl = HOST + "/load-more-chapters?slug=" + slug + "&offset=" + offset + "&orderby=desc";
        var apiResp = fetch(apiUrl);
        if (!apiResp.ok) {
          keepGoing = false;
          break;
        }

        // Dùng response.json() trả về JSONObject
        // json.optString("html") tự unescape JSON escapes
        var json = apiResp.json();
        var htmlStr = json.optString("html", "");
        var hasMore = json.optBoolean("has_more", false);

        if (htmlStr.length() < 10) {
          keepGoing = false;
          break;
        }

        // Parse HTML đã unescape bằng Html.parse()
        var fragment = Html.parse(htmlStr);
        var moreChaps = fragment.select("a.chapter-item");
        if (moreChaps.size() === 0) {
          moreChaps = fragment.select("a");
        }

        var added = 0;
        for (var j = 0; j < moreChaps.size(); j++) {
          var mc = moreChaps.get(j);
          var mcHref = mc.attr("href");
          if (!mcHref || mcHref.length() < 5) {
            continue;
          }
          var mcName = "";
          var mcNameEl = mc.select("h3").first();
          if (mcNameEl) {
            mcName = mcNameEl.text().trim();
          }
          if (!mcName || mcName === "") {
            mcName = mc.text().trim();
          }
          if (mcName.length > 0) {
            result.push({
              name: mcName,
              url: mcHref,
              host: HOST
            });
            added++;
          }
        }

        if (added === 0 || !hasMore) {
          keepGoing = false;
        }
        offset = offset + 20;
        loopCount++;
      } catch (e) {
        Console.log("Load more error: " + e);
        keepGoing = false;
      }
    }
  }

  // Đảo ngược: mới→cũ thành cũ→mới
  result.reverse();

  return Response.success(result);
}
