// chap.js - Ảnh của 1 chương (.reading-content img)
// Chương có mật khẩu (pass nhóm đăng trên Facebook) sẽ không đọc được trong app.
load("config.js");

function execute(url) {
  var response = fetch(normalizeUrl(url));
  if (!response.ok) return Response.error("Không tải được chương: " + response.status);
  var doc = response.html();

  if (doc.select("form.post-password-form, input[name=post_password]").size() > 0) {
    return Response.error("Chương này có mật khẩu. Hãy đọc trên web meothamthuy123.com (pass nhóm đăng trên Facebook).");
  }

  var imgs = doc.select(".reading-content img");
  var data = [];
  for (var i = 0; i < imgs.size(); i++) {
    var src = imgSrc(imgs.get(i));
    if (src && data.indexOf(src) < 0) data.push(src);
  }
  if (data.length === 0) return Response.error("Không tìm thấy ảnh chương");
  return Response.success(data);
}
