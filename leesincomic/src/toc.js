// toc.js - Mục lục (cũ -> mới). Link chương: /truyen/<slug>/chap-<số>?id=<id chương>
// Có lỗi thì trả về 1 dòng "⚠ Lỗi: ..." để thấy nguyên nhân ngay trong app.
load("config.js");

function execute(url) {
  var slug = slugFromUrl(url);
  try {
    var data = getJson(API + "?action=get_comic&slug=" + encodeURIComponent(slug));
    var chaps = (data.comic && data.comic.chapters) || [];
    var list = [];
    for (var i = 0; i < chaps.length; i++) {
      var ch = chaps[i];
      if (isFuture(ch)) continue;                       // chương hẹn giờ chưa ra
      list.push(ch);
    }
    list.sort(function (a, b) { return Number(a.chapterNumber) - Number(b.chapterNumber); });

    var result = [];
    for (var j = 0; j < list.length; j++) {
      var c = list[j];
      var locked = c.isPasswordProtected === true || c.is_password_protected == 1;
      var name = str(c.title) || ("Chương " + str(c.chapterNumber));
      result.push({
        name: (locked ? "🔒 " : "") + name,
        url: HOST + "/truyen/" + slug + "/chap-" + str(c.chapterNumber) + "?id=" + encodeURIComponent(str(c.id)),
        host: HOST
      });
    }
    if (result.length === 0) return Response.success([{ name: "⚠ Truyện chưa có chương", url: comicUrl(slug), host: HOST }]);
    return Response.success(result);
  } catch (e) {
    return Response.success([{ name: "⚠ Lỗi: " + e, url: comicUrl(slug), host: HOST }]);
  }
}
