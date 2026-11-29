// chap.js - Ảnh của 1 chương (link rút gọn tự chuyển hướng tới bài viết chương)
load("config.js");

function execute(url) {
  var response = fetch(fixUrl(url));
  if (!response.ok) return Response.error("Không tải được chương: " + response.status);
  var doc = response.html();
  if (doc.select("form.post-password-form, input[name=post_password]").size() > 0) {
    return Response.error("Chương này có mật khẩu, hãy đọc trên web mangadm.me");
  }
  var imgs = doc.select(".entry-content img");
  var data = [];
  for (var i = 0; i < imgs.size(); i++) {
    var src = imgSrc(imgs.get(i));
    if (!src || /\.svg(\?|$)/i.test(src) || src.indexOf("s.imgur.com") >= 0) continue; // icon
    if (data.indexOf(src) < 0) data.push(src);
  }
  if (data.length === 0) return Response.error("Không tìm thấy ảnh chương");
  return Response.success(data);
}
