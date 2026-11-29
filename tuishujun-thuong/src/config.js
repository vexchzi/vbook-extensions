// config.js - 推书君 bản thường: lọc bỏ 纯爱/耽美, 百合, 后宫, 同人/衍生
var HOST = "https://www.tuishujun.com";
var API = "https://pre-api.tuishujun.com/api/";

// second_type_id bị loại: 13 同人(nam), 24 衍生言情, 25-28 纯爱, 29 百合
var BAN_TYPES = { "13": 1, "24": 1, "25": 1, "26": 1, "27": 1, "28": 1, "29": 1 };
var BAN_TYPE_NAMES = /同人|衍生|纯爱|百合/;
var BAN_TAGS = /耽美|^BL$|百合|^GL$|后宫|种马|同人|衍生|综漫|火影|海贼|原神|斗罗|英美/i;

function str(x) { return x === null || x === undefined ? "" : String(x); }

function api(path) {
  var res = fetch(API + path, { headers: { "Referer": HOST + "/", "Origin": HOST } });
  if (!res.ok) return { error: "API lỗi " + res.status };
  var j = res.json();
  if (!j || j.code != 200) return { error: "API: " + str(j && j.message) };
  return { data: j.data };
}

function bookId(url) {
  var m = /\/books\/(?:read\/)?(\d+)/.exec(str(url));
  return m ? m[1] : "";
}

function isBanned(b) {
  if (!b) return true;
  if (BAN_TYPES[str(b.second_type_id)]) return true;
  if (BAN_TYPE_NAMES.test(str(b.second_type_name)) || BAN_TYPE_NAMES.test(str(b.third_type_name))) return true;
  var tags = b.tag || [];
  var yanqing = /言情/.test(str(b.second_type_name)); // trong ngôn tình, tag 纯爱 nghĩa là "tình yêu trong sáng"
  for (var i = 0; i < tags.length; i++) {
    var t = str(tags[i]);
    if (BAN_TAGS.test(t)) return true;
    if (t == "纯爱" && !yanqing) return true;
  }
  return false;
}

function libInput(first, second, canRead, extra) {
  return "lib:first_type_id=" + first + "&second_type_id=" + second + "&source=0&word_number_type=0&update_type=0&is_exclude_selected=0&is_can_read=" + (canRead ? 1 : 0) + "&is_filter_added_score=0" + str(extra);
}

function toItem(b) {
  var tags = b.tag && b.tag.length ? " · " + b.tag.slice(0, 3).join("/") : "";
  var src = str(b.source_name);
  var read = src == "息壤" || src == "有毒" ? "" : " · " + src;
  return {
    name: str(b.title),
    link: HOST + "/books/" + b.book_id,
    cover: str(b.cover),
    description: str(b.second_type_name) + " · " + str(b.word_number_name) + " · " + str(b.process_name) + read + tags,
    host: HOST
  };
}

// Lọc xong mà trang bị rỗng thì tự lấy tiếp tối đa 3 trang
function listFrom(path, page, size) {
  var p = parseInt(page || "1", 10);
  if (isNaN(p) || p < 1) p = 1;
  var items = [];
  var more = false;
  for (var tries = 0; tries < 3; tries++) {
    var r = api(path + (path.indexOf("?") >= 0 ? "&" : "?") + "page=" + p);
    if (r.error) return Response.error(r.error);
    var d = r.data || {};
    var arr = d.data || [];
    for (var i = 0; i < arr.length; i++) if (!isBanned(arr[i])) items.push(toItem(arr[i]));
    if (d.has_more_pages === true) more = true;
    else if (d.last_page) more = p < d.last_page;
    else if (d.total) more = p * (size || arr.length || 1) < d.total;
    else more = arr.length >= (size || 10);
    if (items.length > 0 || !more) break;
    p++;
  }
  return Response.success(items, more ? String(p + 1) : null);
}
