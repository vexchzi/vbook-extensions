// chap.js - Ảnh chương qua API get_chapter.
// Chương đặt mật khẩu: KHÔNG lấy ảnh (dù API có trả về) - người đọc phải nhập mật khẩu trên web.
load("config.js");

function execute(url) {
  url = str(url);
  var slug = slugFromUrl(url);
  var mNum = /\/chap-([^\/?#]+)/.exec(url);
  var mId = /[?&]id=([^&#]+)/.exec(url);
  if (!slug || !mNum) return Response.error("Link chương không hợp lệ");
  try {
    var api = API + "?action=get_chapter&comicSlug=" + encodeURIComponent(slug) +
      "&chapterNumber=" + encodeURIComponent(decodeURIComponent(mNum[1])) +
      "&id=" + (mId ? mId[1] : "");
    var data = getJson(api);
    var c = data.chapter;
    if (!c) return Response.error(str(data.message) || "Không tìm thấy chương");
    if (c.is_password_protected == 1 || c.isPasswordProtected === true) {
      return Response.error("Chương này đặt mật khẩu. Hãy đọc trên web leesincomic.com.");
    }
    if (isFuture(c)) return Response.error("Chương này chưa tới ngày ra.");
    var imgs = c.images || [];
    var out = [];
    for (var i = 0; i < imgs.length; i++) {
      var s = str(imgs[i]).trim();
      if (s && out.indexOf(s) < 0) out.push(s);
    }
    if (out.length === 0) return Response.error("Chương chưa có ảnh");
    return Response.success(out);
  } catch (e) {
    return Response.error("Không tải được chương: " + e);
  }
}
