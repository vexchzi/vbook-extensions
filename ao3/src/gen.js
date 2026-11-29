// gen.js - Danh sách truyện (tìm kiếm có bộ lọc hoặc trang tag)
load("config.js");

function execute(url, page) {
  url = absUrl(url);
  // Link tag từ trang chi tiết: /tags/<tag> -> /tags/<tag>/works
  var m = /^(https:\/\/archiveofourown\.org\/tags\/[^?#]+?)(\/works)?\/?(\?.*)?$/.exec(url);
  if (m) url = m[1] + "/works" + (m[3] || "");
  return listPage(url, page);
}
