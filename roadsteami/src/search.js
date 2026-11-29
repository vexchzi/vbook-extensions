// search.js - Tìm novel
load("config.js");

function execute(key, page) {
  return listPage(novelSearchUrl(key, ""), page);
}
