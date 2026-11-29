load("config.js");

function execute(key, page) {
  return listPage(HOST + "/tim-kiem?key=" + encodeURIComponent(str(key).trim()), page);
}
