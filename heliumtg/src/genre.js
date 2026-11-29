// genre.js - Danh sách thể loại (tag) lấy từ dữ liệu truyện
// Chỉ hiện tag có từ 2 truyện trở lên, sắp xếp theo số truyện giảm dần

load("config.js");

function execute() {
  var data = loadData();
  if (!data) return Response.error("Không tải được dữ liệu từ heliumtg.com");

  var counts = {};
  var names = {};
  for (var slug in data) {
    if (!data.hasOwnProperty(slug)) continue;
    var tags = (data[slug] && data[slug].tags) || [];
    var seen = {};
    for (var i = 0; i < tags.length; i++) {
      var key = normalize(tags[i]);
      if (!key || seen[key]) continue;
      seen[key] = true;
      counts[key] = (counts[key] || 0) + 1;
      if (!names[key]) names[key] = String(tags[i]).trim();
    }
  }

  var keys = [];
  for (var k in counts) {
    if (counts.hasOwnProperty(k) && counts[k] >= 2) keys.push(k);
  }
  keys.sort(function (a, b) { return counts[b] - counts[a]; });

  var result = [];
  for (var j = 0; j < keys.length; j++) {
    result.push({
      title: names[keys[j]] + " (" + counts[keys[j]] + ")",
      input: "tag:" + names[keys[j]],
      script: "gen.js"
    });
  }
  return Response.success(result);
}
