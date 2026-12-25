// استدعاء أدوات إنشاء السيرفر وقراءة الملفات
const http = require("http");
const fs = require("fs");
const path = require("path");

// عنوان السيرفر ورقم المنفذ
const host = "127.0.0.1";
const port = 7100;

// أنواع الملفات التي يعرفها السيرفر
const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon"
};

// إنشاء السيرفر المحلي
const server = http.createServer(function (request, response) {
    // إذا فتح المستخدم الصفحة الرئيسية نعرض ملف index.html
    let url = request.url.split("?")[0];
    if (url === "/") {
        url = "/index.html";
    }

    // تحويل الرابط إلى مسار ملف داخل مجلد المشروع
    const filepath = path.join(__dirname, "..", decodeURIComponent(url));

    // منع فتح ملفات خارج مجلد المشروع
    if (!filepath.startsWith(path.join(__dirname, ".."))) {
        response.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
        response.end("غير مسموح بفتح هذا الملف");
        return;
    }

    // قراءة الملف المطلوب وإرساله للمتصفح
    console.log(filepath);
    fs.readFile(filepath, function (error, data) {
        if (error) {
            response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
            response.end("الملف غير موجود");
            return;
        }

        const ext = path.extname(filepath).toLowerCase();
        response.writeHead(200, {
            "content-type": types[ext] || "application/octet-stream"
        });
        response.end(data);
    });
});

// تشغيل السيرفر
server.listen(port, host, function () {
    console.log("server is running at http://" + host + ":" + port);
});


