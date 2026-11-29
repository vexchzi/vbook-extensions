// chap.js - Nội dung chương
load("config.js");

function execute(url) {
  var r = getDoc(adultUrl(absUrl(url)));
  if (r.error) return Response.error(r.error);
  var doc = r.doc;

  // Nhiều chương: #chapters .chapter .userstuff ; 1 chương: #chapters > .userstuff
  var box = doc.select("#chapters div.chapter div.userstuff[role=article]").first();
  if (!box) box = doc.select("#chapters div.userstuff").first();
  if (!box) box = doc.select("#workskin div.userstuff").last();
  if (!box) return Response.error("Không tìm thấy nội dung chương");

  box.select("h3.landmark, script, style").remove();
  var out = "";

  // Ghi chú đầu chương (nếu có)
  var notes = doc.select("#chapters div.chapter div.preface div.notes blockquote, #workskin > div.preface div.notes blockquote").first();
  if (notes) {
    var nt = str(notes.html()).trim();
    if (nt) out += "<p><i>Ghi chú tác giả:</i></p><blockquote>" + nt + "</blockquote><hr>";
  }
  out += str(box.html());
  if (!out.replace(/<[^>]*>/g, "").trim()) return Response.error("Chương trống");
  return Response.success(out);
}
