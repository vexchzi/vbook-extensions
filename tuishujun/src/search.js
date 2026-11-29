load("config.js");

function execute(key, page) {
  return listFrom("searchBook?search_value=" + encodeURIComponent(str(key).trim()), page, 10);
}
