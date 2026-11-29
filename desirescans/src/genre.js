// genre.js - Thể loại (lấy theo menu thể loại trên trang chủ)
load("config.js");

var GENRES = [
  ["Yaoi", "yaoi"], ["Romance", "romance"], ["Drama", "drama"], ["Mature", "mature"],
  ["Adult", "adult"], ["Smut", "smut"], ["Fantasy", "fantasy"], ["Comedy", "comedy"],
  ["Supernatural", "supernatural"], ["Psychological", "psychological"],
  ["School life", "school-life"], ["Shounen ai", "shounen-ai"], ["Historical", "historical"],
  ["Action", "action"], ["Slice of life", "slice-of-life"]
];

function execute() {
  var result = [];
  for (var i = 0; i < GENRES.length; i++) {
    result.push({ title: GENRES[i][0], input: HOST + "/genres/" + GENRES[i][1], script: "gen.js" });
  }
  return Response.success(result);
}
