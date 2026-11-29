// search.js - Tìm truyện
load("config.js");

function execute(key, page) {
  return listPage(HOST + "/?s=" + encodeURIComponent(key) + "&post_type=wp-manga", page);
}
