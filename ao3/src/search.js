// search.js - Tìm kiếm (tên truyện, tác giả, fandom, tag...)
load("config.js");

function execute(key, page) {
  return listPage(searchUrl(key, "&work_search%5Bsort_column%5D=_score"), page);
}
