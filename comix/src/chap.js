// Ảnh chương: trình đọc chỉ gắn ảnh khi tới gần trang đó, nên bấm "Go to page N"
// (mỗi 5 trang) để trang tự tải hết rồi đọc src theo thứ tự data-page.
load("config.js");

var LOAD_JS = "(async function(){var S=function(ms){return new Promise(function(r){setTimeout(r,ms)})};" +
  "function pages(){return Array.prototype.slice.call(document.querySelectorAll('.rpage-page'))}" +
  "function go(n){var b=document.querySelector('button[aria-label=\"Go to page '+n+'\"]');if(b){b.click();return true}" +
  "var p=document.querySelector('.rpage-page[data-page=\"'+n+'\"]');if(p){p.scrollIntoView();return true}return false}" +
  "var total=pages().length;for(var n=1;n<=total;n+=5){go(n);await S(400);}" +
  "for(var pass=0;pass<3;pass++){var miss=pages().filter(function(p){return !p.querySelector('img.rpage-page__img')});if(!miss.length)break;" +
  "for(var i=0;i<miss.length;i++){go(miss[i].getAttribute('data-page'));await S(500);}}" +
  "await S(500);document.documentElement.setAttribute('data-vbdone','1');})();";

function execute(url) {
  var r = null;
  try {
    r = openPage(absUrl(url), function (d) { return d.select(".rpage-page").size() > 0; }, 20000);
    var total = r.doc.select(".rpage-page").size();
    if (total == 0) return Response.error("Không tải được chương: " + diag(r.doc));
    r.b.callJs(LOAD_JS, 3000);
    var doc = waitDoc(r.b, isDone, 30000 + total * 600);
    var pages = doc.select(".rpage-page");
    var data = [];
    var missing = 0;
    for (var i = 0; i < pages.size(); i++) {
      var img = pages.get(i).select("img.rpage-page__img").first();
      var src = img ? str(img.attr("src")).trim() : "";
      if (src && src.indexOf("data:") !== 0) data.push(absUrl(src));
      else missing++;
    }
    if (data.length == 0) return Response.error("Không lấy được ảnh chương. Thử lại.");
    return Response.success(data);
  } finally {
    if (r) r.b.close();
  }
}
