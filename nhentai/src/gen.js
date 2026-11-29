load("config.js");

function execute(url, page) {
  return listPage(toSearch(url), page);
}
