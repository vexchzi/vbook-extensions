load("config.js");

function execute() {
  var tags = [
    ["Yaoi", "yaoi"], ["Males only", "males only"], ["Bara / Muscle", "muscle"], ["Dilf", "dilf"],
    ["Big penis", "big penis"], ["Anal", "anal"], ["Bbm", "bbm"], ["Crossdressing", "crossdressing"],
    ["Tomgirl", "tomgirl"], ["Schoolboy uniform", "schoolboy uniform"], ["Kissing", "kissing"],
    ["Story arc", "story arc"], ["Multi-work series", "multi-work series"], ["Tankoubon", "tankoubon"],
    ["Full color", "full color"], ["Uncensored", "uncensored"], ["Yuri", "yuri"], ["Females only", "females only"],
    ["Big breasts", "big breasts"], ["Sole female", "sole female"], ["Sole male", "sole male"],
    ["Milf", "milf"], ["Glasses", "glasses"], ["Stockings", "stockings"], ["Kemonomimi", "kemonomimi"],
    ["Futanari", "futanari"], ["Gender bender", "gender bender"], ["Harem", "harem"],
    ["Netorare", "netorare"], ["Femdom", "femdom"], ["Tentacles", "tentacles"], ["Elf", "elf"],
    ["Monster", "monster"], ["Maid", "maid"], ["Teacher", "teacher"]
  ];
  var list = [];
  for (var i = 0; i < tags.length; i++) {
    list.push({ title: tags[i][0], input: searchUrl('tag:"' + tags[i][1] + '"', "popular"), script: "gen.js" });
  }
  var langs = [["Tiếng Anh", "english"], ["Tiếng Nhật", "japanese"], ["Tiếng Trung", "chinese"]];
  for (var j = 0; j < langs.length; j++) {
    list.push({ title: "Yaoi " + langs[j][0], input: searchUrl('tag:"yaoi" language:"' + langs[j][1] + '"', ""), script: "gen.js" });
  }
  return Response.success(list);
}
