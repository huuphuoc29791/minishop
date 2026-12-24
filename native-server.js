import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {products} from './src/data/products.js';
import {categories} from './src/data/categories.js';

const PORT = 3000;

// Hàm tiện ích: trả về JSON kèm status code
const sendJson = (res, statusCode, data) => {
    res.writeHead(statusCode, {'Content-Type': 'application/json; charset=utf-8'});
    res.end(JSON.stringify(data));
};

const server = createServer(async (req, res) => {
    const {pathname} = new URL(req.url, `http://${req.headers.host}`);
    console.log(`${req.method} ${pathname}`);

    // Chỉ xử lý GET trong buổi này
    if (req.method !== 'GET') {
        return sendJson(res, 405, {message: 'Method not allowed'});
    }

    // GET /
    if (pathname === '/') {
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
        return res.end('<h1>Chào mừng đến với MiniShop</h1>');
    }

    // GET /about → đọc file HTML bằng module fs
    if (pathname === '/about') {
        const filePath = path.join(import.meta.dirname, 'public', 'about.html');
        const html = await readFile(filePath, 'utf-8');
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
        return res.end(html);
    }

    // GET /products
    if (pathname === '/products') {
        return sendJson(res, 200, products);
    }

    // GET /products/:id → tự tách id bằng biểu thức chính quy
    const match = pathname.match(/^\/products\/(\d+)$/);
    if (match) {
        const id = Number(match[1]);
        const product = products.find((p) => p.id === id);
        if (!product) {
            return sendJson(res, 404, {message: 'Không tìm thấy sản phẩm'});
        }
        return sendJson(res, 200, product);
    }

    // GET /categories
    if (pathname === '/categories') {
        return sendJson(res, 200, categories);
    }

    // Không khớp route nào → 404
    return sendJson(res, 404, {message: 'Không tìm thấy trang'});
});

server.listen(PORT, () => {
    console.log(`Server chạy tại http://localhost:${PORT}`);
});
