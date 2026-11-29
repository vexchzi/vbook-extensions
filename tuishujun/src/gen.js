load("config.js");

function execute(url, page) {
  url = str(url);
  if (url.indexOf("lib:") === 0) {
    var q = url.substring(4);
    return listFrom("listBookRepository?" + q, page, 20);
  }
  if (url.indexOf("tag:") === 0) {
    var parts = url.substring(4).split(":");
    return listFrom("searchBookByTag?search_value=" + encodeURIComponent(parts[0]) + "&sort_field=" + (parts[1] || "score") + "&pageSize=20", page, 20);
  }
  var m = /\/tags\/([^\/?#]+)/.exec(url);
  if (m) return listFrom("searchBookByTag?search_value=" + m[1] + "&sort_field=score&pageSize=20", page, 20);
  return Response.error("Link không hỗ trợ");
}
