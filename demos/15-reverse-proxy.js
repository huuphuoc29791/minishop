// Reverse Proxy tí hon, đóng vai máy chủ đứng trước ứng dụng trên Cloud.
// Chạy: node demos/15-reverse-proxy.js  → http://localhost:8080 chuyển tới cổng 3000
import http from 'node:http';

const TARGET = {host: '127.0.0.1', port: Number(process.env.TARGET_PORT ?? 3000)};
const PORT = 8080;

http.createServer((req, res) => {
    const headers = {
        ...req.headers,
        // Ghi địa chỉ thật của client và giao thức mà client đã dùng.
        // Proxy thật nhận HTTPS; ở đây ta giả vờ để thử trên máy mình
        'x-forwarded-for': [req.headers['x-forwarded-for'], req.socket.remoteAddress]
            .filter(Boolean).join(', '),
        'x-forwarded-proto': 'https',
    };
    const options = {...TARGET, method: req.method, path: req.url, headers};
    const upstream = http.request(options, (reply) => {
        res.writeHead(reply.statusCode, reply.headers);
        reply.pipe(res);
    });
    upstream.on('error', () => {
        if (!res.headersSent) res.writeHead(502);
        res.end('502 Bad Gateway');
    });
    req.pipe(upstream);
}).listen(PORT, () => console.log(`Proxy: http://localhost:${PORT} → cổng ${TARGET.port}`));
