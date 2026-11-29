var G = ["Yaoi", "Shounen Ai", "Omegaverse", "boys_love", "Romance", "Drama", "Comedy", "Fantasy", "Historical", "Slice of Life",
  "School Life", "College", "Office", "Mature", "Smut", "Adult", "Psychological", "Mystery", "Thriller", "Horror", "Tragedy",
  "Supernatural", "Action", "Adventure", "Sports", "Sci-Fi", "Isekai", "Reincarnation", "Regression", "Revenge", "Age Gap",
  "Childhood friends", "Showbiz", "Royalty", "Martial Arts", "Josei", "Seinen", "Shoujo", "Shounen", "Yuri", "Shoujo Ai"];

function execute() {
  var list = [];
  for (var i = 0; i < G.length; i++) list.push({ title: G[i] == "boys_love" ? "Boys Love" : G[i], input: "genre=" + encodeURIComponent(G[i]) + "&sort=latestChapter", script: "gen.js" });
  list.push({ title: "Hoàn thành", input: "status=COMPLETED&sort=popularityAll", script: "gen.js" });
  list.push({ title: "Manhwa", input: "type=MANHWA", script: "gen.js" });
  list.push({ title: "Manga", input: "type=MANGA", script: "gen.js" });
  list.push({ title: "Manhua", input: "type=MANHUA", script: "gen.js" });
  return Response.success(list);
}
