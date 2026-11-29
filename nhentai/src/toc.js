load("config.js");

function execute(url) {
  var id = galleryId(url);
  return Response.success([{ name: "Đọc truyện", url: HOST + "/g/" + id + "/", host: HOST }]);
}
