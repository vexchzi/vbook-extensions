// genre.js - Bộ lọc theo rating / category (ID cố định của AO3)
load("config.js");

function execute() {
  var cats = [["M/M", 23], ["F/M", 22], ["F/F", 116], ["Gen", 21], ["Multi", 2246], ["Other", 24]];
  var ratings = [["General Audiences", 10], ["Teen And Up", 11], ["Mature", 12], ["Explicit", 13], ["Not Rated", 9]];
  var sort = "&work_search%5Bsort_column%5D=kudos_count";
  var list = [];
  for (var i = 0; i < cats.length; i++) {
    list.push({ title: cats[i][0], input: searchUrl("", "&work_search%5Bcategory_ids%5D%5B%5D=" + cats[i][1] + sort), script: "gen.js" });
    list.push({ title: cats[i][0] + " (Tiếng Việt)", input: searchUrl("", "&work_search%5Bcategory_ids%5D%5B%5D=" + cats[i][1] + "&work_search%5Blanguage_id%5D=vi" + sort), script: "gen.js" });
  }
  for (var j = 0; j < ratings.length; j++) {
    list.push({ title: "Rating: " + ratings[j][0], input: searchUrl("", "&work_search%5Brating_ids%5D=" + ratings[j][1] + sort), script: "gen.js" });
  }
  return Response.success(list);
}
