// gen.js - Danh sách truyện (listing / thể loại)
load("config.js");

function execute(url, page) {
  return listPage(normalizeUrl(url), page);
}
