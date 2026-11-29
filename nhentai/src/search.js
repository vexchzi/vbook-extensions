// Hỗ trợ cú pháp tìm kiếm của nhentai: tag:"yaoi" language:"english" -tag:"x"
// Gõ "bl: từ khóa" để chỉ tìm trong Yaoi.
load("config.js");

function execute(key, page) {
  var k = str(key).trim();
  if (/^bl\s*:/i.test(k)) k = 'tag:"yaoi" ' + k.replace(/^bl\s*:/i, "").trim();
  if (/^\d{3,7}$/.test(k)) {
    return Response.success([{ name: "Mở truyện #" + k, link: HOST + "/g/" + k + "/", cover: "", description: "", host: HOST }], null);
  }
  return listPage(searchUrl(k, ""), page);
}
