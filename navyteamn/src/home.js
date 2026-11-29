// home.js - Trang chủ Navy Team
// Trả về danh sách các tab hiển thị ở phần Khám Phá

function execute() {
  return Response.success([
    {
      title: "Mới cập nhật",
      input: "https://navyteamn.com/truyen-moi-cap-nhat",
      script: "homecontent.js",
    },
    {
      title: "Truyện đã hoàn",
      input: "https://navyteamn.com/truyen-da-hoan",
      script: "homecontent.js",
    },
    {
      title: "Truyện tranh",
      input: "https://navyteamn.com/danh-sach-truyen/truyen-tranh",
      script: "homecontent.js",
    },
    {
      title: "Tiểu thuyết",
      input: "https://navyteamn.com/danh-sach-truyen/tieu-thuyet",
      script: "homecontent.js",
    },
    {
      title: "BL",
      input: "https://navyteamn.com/the-loai/bl",
      script: "homecontent.js",
    },
    {
      title: "GL",
      input: "https://navyteamn.com/the-loai/gl",
      script: "homecontent.js",
    },
    {
      title: "Hành động",
      input: "https://navyteamn.com/the-loai/hanh-dong",
      script: "homecontent.js",
    },
  ]);
}
