// Ảnh chương chỉ hiện sau khi trang tự chạy (có bước "Browser verification" của Cloudflare).
// Plugin mở trang bằng trình duyệt ẩn, đợi trang tự tải rồi lấy ảnh.
// Plugin KHÔNG tự vượt bước xác minh. Nếu bị chặn: bấm mở chương trên web trong vBook,
// tự xác minh một lần, rồi quay lại tải lại chương.
load("config.js");

var COLLECT_JS = "(function(){var o=[],s={};var im=document.querySelectorAll('img');for(var i=0;i<im.length;i++){var e=im[i];var u=e.currentSrc||e.src||e.getAttribute('data-src')||'';if(!u||/^data:|^blob:/.test(u))continue;if(/site-assets|\\/og\\/|cover\\.|avatar|logo|favicon|_next\\/image/i.test(u))continue;if(!/webtoonlib/i.test(u))continue;if(e.naturalWidth&&e.naturalWidth<200)continue;if(s[u])continue;s[u]=1;o.push(u);}var v=/Browser verification/i.test(document.body?document.body.innerText:'');var b=0;for(var k=0;k<im.length;k++)if(/^blob:/.test(im[k].src))b++;return JSON.stringify({imgs:o,verify:v,blob:b,cv:document.querySelectorAll('canvas').length});})()";
var SCROLL_JS = "window.scrollBy(0, Math.max(800, window.innerHeight*0.9)); document.body.scrollHeight - window.scrollY - window.innerHeight";

function execute(url) {
  var STAGE = "launch";
  var browser = null;
  try {
    browser = Engine.newBrowser();
    browser.launch(url, 20000);
    var r = null, last = -1, still = 0;
    for (var i = 0; i < 80; i++) {
      STAGE = "collect " + i;
      r = JSON.parse(str(browser.callJs(COLLECT_JS, 300)));
      if (r.verify && !r.imgs.length) { sleep(1000); if (i > 15) break; continue; }
      var left = parseInt(str(browser.callJs(SCROLL_JS, 400)), 10);
      sleep(400);
      if (r.imgs.length == last) still++; else still = 0;
      last = r.imgs.length;
      if (r.imgs.length && (left <= 50 && still >= 3 || still >= 8)) break;
    }
    browser.close(); browser = null;
    if (r && r.imgs.length) return Response.success(r.imgs);
    if (r && r.verify) return Response.error("Trang đang yêu cầu xác minh trình duyệt (Cloudflare). Mở chương này trên web trong vBook, tự xác minh một lần rồi tải lại chương.");
    return Response.error("Không thấy ảnh" + (r ? " (blob=" + r.blob + ", canvas=" + r.cv + ")" : ""));
  } catch (e) {
    try { if (browser) browser.close(); } catch (e2) {}
    return Response.error("Lỗi [" + STAGE + "]: " + errText(e));
  }
}
