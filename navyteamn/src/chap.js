// chap.js - Lấy nội dung chương truyện
// url: URL của chương (VD: /truyen/khuc-ca-tro-tan-novel/chuong-1)

var HOST = "https://navyteamn.com";

function execute(url) {
  var fullUrl = url.indexOf("http") === 0 ? url : HOST + url;

  var response = fetch(fullUrl);
  if (!response.ok) {
    return Response.error("Không thể tải chương: " + response.status);
  }

  var doc = response.html();

  // Lấy nội dung chương từ .chapter-content
  var contentEl = doc.select(
    ".chapter-content, .reading-content, .content-chapter, #chapter-content"
  ).first();

  if (!contentEl) {
    return Response.error("Không tìm thấy nội dung chương");
  }

  // Loại bỏ các phần tử không mong muốn (quảng cáo, script, style)
  contentEl.select("script, style, .ads, .advertisement, iframe, noscript").remove();

  // Lấy HTML nội dung (giữ nguyên thẻ <p>, <br> để Vbook xử lý format)
  var content = contentEl.html();

  return Response.success(content);
}
