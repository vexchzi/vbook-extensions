load("config.js");

function execute(url, page) {
  url = str(url);
  if (url.indexOf("lib:") === 0) return listFrom("listBookRepository?" + url.substring(4), page, 10);
  if (url.indexOf("tag:") === 0) {
    var parts = url.substring(4).split(":");
    return listFrom("searchBookByTag?search_value=" + encodeURIComponent(parts[0]) + "&sort_field=" + (parts[1] || "score") + "&pageSize=20", page, 20);
  }
  return Response.error("Link không hỗ trợ");
}
