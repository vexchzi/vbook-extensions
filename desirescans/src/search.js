// search.js - Tìm truyện theo tên
load("config.js");

function execute(key, page) {
  return listPage(HOST + "/series?q=" + encodeURIComponent(key) + "&type=" + COMIC_TYPES, page);
}
