// Mục lục: bấm "Next page" trong danh sách chương của trang để gom hết,
// mỗi số chương giữ 1 bản (ưu tiên nhóm dịch làm nhiều chương nhất của bộ).
load("config.js");

var COLLECT_JS = "(async function(){var S=function(ms){return new Promise(function(r){setTimeout(r,ms)})};" +
  "var box=document.createElement('div');box.id='vb-out';box.style.display='none';" +
  "var seen={};function grab(){document.querySelectorAll('li.mchap-item').forEach(function(li){var a=li.querySelector('a.mchap-row__primary,a[href*=\"-chapter-\"]');if(!a)return;var h=a.getAttribute('href');if(seen[h])return;seen[h]=1;" +
  "var g=li.querySelector('a.mchap-row__group,a[href^=\"/groups/\"]');var o=document.createElement('a');o.setAttribute('href',h);o.setAttribute('data-g',g?g.textContent.trim():'');o.textContent=a.textContent.trim();box.appendChild(o);});}" +
  "for(var i=0;i<200;i++){grab();var nx=document.querySelector('button[aria-label=\"Next page\"]');if(!nx||nx.disabled)break;" +
  "var f=document.querySelector('li.mchap-item a');var first=f?f.getAttribute('href'):'';nx.click();" +
  "for(var k=0;k<40;k++){await S(250);var f2=document.querySelector('li.mchap-item a');if(f2&&f2.getAttribute('href')!==first)break;}}" +
  "grab();document.body.appendChild(box);document.documentElement.setAttribute('data-vbdone','1');})();";

function chapKey(name) {
  var m = /Ch(?:apter)?\.?\s*([\d.]+)/i.exec(name);
  return m ? String(parseFloat(m[1])) : name;
}

function execute(url) {
  url = absUrl(url).split("?")[0].replace(/\/+$/, "");
  var r = null;
  try {
    r = openPage(url, function (d) { return d.select("li.mchap-item").size() > 0 || str(d.text()).indexOf("No chapters") >= 0; }, 20000);
    if (r.doc.select("li.mchap-item").size() == 0)
      return Response.success([{ name: "⚠ Không thấy chương: " + diag(r.doc), url: url, host: HOST }]);
    r.b.callJs(COLLECT_JS, 3000);
    var doc = waitDoc(r.b, isDone, 90000);
    var links = doc.select("#vb-out a");
    if (links.size() == 0) links = doc.select("li.mchap-item a.mchap-row__primary");

    var all = [];
    var count = {};
    for (var i = 0; i < links.size(); i++) {
      var a = links.get(i);
      var name = str(a.text()).trim();
      var g = str(a.attr("data-g"));
      if (!g) {
        var li = a.parent();
        while (li && !li.hasClass("mchap-item")) li = li.parent();
        if (li) g = str(li.select("a.mchap-row__group").text()).trim();
      }
      all.push({ name: name, href: absUrl(a.attr("href")), g: g });
      count[g] = (count[g] || 0) + 1;
    }

    var best = {};
    var order = [];
    for (var j = 0; j < all.length; j++) {
      var c = all[j];
      var key = chapKey(c.name);
      if (!best[key]) { best[key] = c; order.push(key); }
      else if ((count[c.g] || 0) > (count[best[key].g] || 0)) best[key] = c;
    }
    order.sort(function (x, y) {
      var a = parseFloat(x), b = parseFloat(y);
      if (isNaN(a) || isNaN(b)) return 0;
      return a - b;
    });
    var list = [];
    for (var o = 0; o < order.length; o++) {
      var it = best[order[o]];
      list.push({ name: it.name + (it.g ? " · " + it.g : ""), url: it.href, host: HOST });
    }
    return Response.success(list);
  } catch (e) {
    return Response.success([{ name: "⚠ Lỗi: " + e, url: url, host: HOST }]);
  } finally {
    if (r) r.b.close();
  }
}
