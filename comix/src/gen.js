load("config.js");

function execute(url, page) {
  url = absUrl(url);
  if (url.indexOf("content_rating=") < 0) url = setParam(url, "content_rating", ALL_RATINGS);
  return listPage(url, page);
}
