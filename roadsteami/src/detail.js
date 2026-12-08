load("config.js");
function execute(url) {
  try { return storyDetail(url); } catch (e) { return Response.error("Lỗi: " + errText(e)); }
}
