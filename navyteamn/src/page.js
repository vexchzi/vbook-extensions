// page.js - Trả về danh sách các trang mục lục
// url: url truyện giống detail
// Trả về mảng các page (mỗi page sẽ được truyền vào toc.js)

var HOST = "https://navyteamn.com";

function execute(url) {
  var response = fetch(url);
  if (!response.ok) {
    return Response.success([url]);
  }

  var doc = response.html();

  // Đếm số chapter hiện có trong HTML
  var chapters = doc.select("a.chapter-item");
  var count = chapters.size();

  // Lấy slug
  var slug = "";
  var renderEl = doc.select("#chapter-list-render").first();
  if (renderEl) {
    slug = renderEl.attr("data-slug");
  }
  if (!slug || slug === "") {
    var urlParts = url.split("/");
    for (var p = urlParts.length - 1; p >= 0; p--) {
      if (urlParts[p] && urlParts[p].length > 0) {
        slug = urlParts[p];
        break;
      }
    }
  }

  // Nếu ít hơn 20 chương, chỉ cần 1 trang
  if (count < 20) {
    return Response.success([url]);
  }

  // Nếu >= 20 chương, tạo nhiều trang
  // Mỗi page = url gốc + API offset
  // Trang 1: url gốc (20 chương đầu)
  // Trang 2+: API URL
  var pages = [];
  pages.push(url);

  // Tạo tối đa 50 trang (mỗi trang 20 chương = 1000 chương max)
  for (var i = 1; i <= 50; i++) {
    var apiPage = HOST + "/load-more-chapters?slug=" + slug + "&offset=" + (i * 20) + "&orderby=desc";
    pages.push(apiPage);
  }

  return Response.success(pages);
}
