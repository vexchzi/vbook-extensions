// gen.js - Danh sách novel
load("config.js");

function execute(url, page) {
  url = normalizeUrl(url);
  // Link thể loại /manga-genre/<slug>/ (từ trang chi tiết) -> chỉ lấy novel thuộc thể loại đó
  var m = /\/manga-genre\/([^\/?#]+)/.exec(url);
  if (m && m[1] != "novel") url = novelSearchUrl("", "&genre%5B%5D=" + m[1] + "&op=1");
  else if (m) url = novelSearchUrl("", "&m_orderby=latest");
  return listPage(url, page);
}
