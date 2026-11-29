load("config.js");

function execute(url) {
  var id = bookId(url);
  if (!id) return Response.error("Link không hợp lệ");
  var r = api("getBookDetail?book_id=" + id);
  if (r.error) return Response.error(r.error);
  var b = r.data;
  if (isBanned(b)) return Response.error("Bản thường không hiển thị truyện thuộc đam mỹ / bách hợp / hậu cung / đồng nhân.");
  var genres = [];
  var tags = b.tag || [];
  for (var i = 0; i < tags.length; i++) genres.push({ title: str(tags[i]), input: "tag:" + tags[i] + ":score", script: "gen.js" });

  var info = [];
  if (b.second_type_name) info.push("Phân loại: " + b.second_type_name);
  info.push("Số chữ: " + str(b.word_number_name) + " · " + str(b.chapter_number) + " chương");
  info.push("Trạng thái: " + str(b.process_name) + " (" + str(b.last_update_time) + ")");
  info.push("Nguồn: " + str(b.source_name));
  if (b.score && b.score != "0.0") info.push("Điểm 推书君: " + b.score + " (" + b.score_people_number + " người)");
  var src = str(b.source_name);
  if (src != "息壤" && src != "有毒") info.push("⚠ Truyện thuộc " + src + ": 推书君 chỉ có thông tin, đọc tại " + str(b.source_url));

  var desc = str(b.info || b.intro || b.description);
  return Response.success({
    name: str(b.title),
    cover: str(b.cover),
    host: HOST,
    author: str(b.author_nickname),
    description: desc.replace(/\r?\n/g, "<br>"),
    detail: info.join("<br>"),
    ongoing: !/完结|完本/.test(str(b.process_name)),
    genres: genres
  });
}
