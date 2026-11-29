// search.js - Tìm theo tên / tên khác (không phân biệt dấu)
load("config.js");

function execute(key, page) {
  try {
    var all = loadCatalog();
    var q = normalize(key);
    var list = [];
    for (var i = 0; i < all.length; i++) {
      if (normalize(all[i].t + " " + all[i].o + " " + all[i].s.replace(/-/g, " ")).indexOf(q) >= 0) list.push(all[i]);
    }
    list.sort(function (a, b) { return a.u < b.u ? 1 : (a.u > b.u ? -1 : 0); });
    return paginate(list, page);
  } catch (e) {
    return Response.error("Không tìm được: " + e);
  }
}
