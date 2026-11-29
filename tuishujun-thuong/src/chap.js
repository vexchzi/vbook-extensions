load("config.js");

function execute(url) {
  var id = bookId(url);
  var m = /chapter_id=(\d+)/.exec(str(url));
  if (!m) return Response.error("Không có chương để đọc");
  var r = api("getBookChapterDetail?book_id=" + id + "&chapter_id=" + m[1] + "&is_preload=0");
  if (r.error) return Response.error(r.error);
  var d = r.data;
  var content = str(d.content);
  if (d.is_pay && content.length < 200) return Response.error("Chương trả phí: " + content + " (đọc trong app 息壤/推书君)");
  var html = content.split(/\r?\n/).map(function (l) {
    l = l.replace(/^[\s　]+|[\s　]+$/g, "");
    return l ? "<p>" + l.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</p>" : "";
  }).join("");
  if (d.author_word) html += "<hr><p><i>作者有话说：" + str(d.author_word) + "</i></p>";
  return Response.success(html);
}
