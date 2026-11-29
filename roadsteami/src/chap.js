// chap.js - Nội dung chương (chữ)
load("config.js");

function execute(url) {
  var response = fetch(normalizeUrl(url));
  if (!response.ok) return Response.error("Không tải được chương: " + response.status);
  var doc = response.html();
  if (doc.select(".post-password-form, form[action*=postpass]").size() > 0)
    return Response.error("Chương này có mật khẩu. Hãy đọc trên web.");

  var box = doc.select(".reading-content .text-left").first();
  if (!box) box = doc.select(".reading-content .text-right").first();
  if (!box) box = doc.select(".reading-content").first();
  if (!box) return Response.error("Không tìm thấy nội dung chương");

  box.select("script, style, noscript, iframe, ins, input, form, #text-chapter-toolbar, [data-cl-spot]").remove();
  box.select("img[alt='NOVEL HD']").remove(); // banner của team
  var imgs = box.select("img");
  for (var i = 0; i < imgs.size(); i++) {
    var s = imgSrc(imgs.get(i));
    if (s) imgs.get(i).attr("src", s);
  }
  var html = str(box.html()).replace(/&nbsp;/g, " ");
  if (!html.replace(/<[^>]*>/g, "").trim()) return Response.error("Chương không có nội dung chữ");
  return Response.success(html);
}
