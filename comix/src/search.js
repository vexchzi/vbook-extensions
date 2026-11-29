// Gõ "bl: từ khóa" để chỉ tìm trong Boys Love
load("config.js");

function execute(key, page) {
  var k = str(key).trim();
  var g = "";
  if (/^bl\s*:/i.test(k)) { g = BL; k = k.replace(/^bl\s*:/i, "").trim(); }
  return listPage(browseUrl(g, "&q=" + encodeURIComponent(k) + "&sort=relevance:desc"), page);
}
