load("config.js");
function execute(url) {
  try { return storyToc(url); } catch (e) { return Response.success([{ name: "⚠ Lỗi: " + errText(e), url: url, host: HOST }]); }
}
