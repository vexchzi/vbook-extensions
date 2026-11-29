load("config.js");

function execute(url) {
  var id = bookId(url);
  var r = api("bookDirectory?book_id=" + id);
  if (r.error) return Response.success([{ name: "⚠ " + r.error, url: HOST + "/books/" + id, host: HOST }]);
  var vols = (r.data && r.data.data) || [];
  var list = [];
  for (var v = 0; v < vols.length; v++) {
    var chs = vols[v].chapter_list || [];
    for (var c = 0; c < chs.length; c++) {
      var ch = chs[c];
      list.push({
        name: (ch.is_pay ? "🔒 " : "") + str(ch.title),
        url: HOST + "/books/read/" + id + "?chapter_id=" + ch.chapter_id,
        host: HOST
      });
    }
  }
  if (list.length == 0) list.push({ name: "⚠ Truyện này không đọc được trên 推书君 (chỉ có thông tin, xem nguồn gốc)", url: HOST + "/books/" + id, host: HOST });
  return Response.success(list);
}
