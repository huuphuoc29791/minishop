import express from 'express';
import path from 'node:path';
import {products} from './src/data/products.js';
import {categories} from './src/data/categories.js';

const app = express();
const PORT = 3000;

// Hàm kiểm tra ID là số nguyên dương (dùng chung cho Bài 2 và Bài 3)
const isValidId = (id) => Number.isInteger(id) && id > 0;

// GET / → trang chủ (HTML)
app.get('/', (req, res) => {
    res.send('<h1>Chào mừng đến với MiniShop</h1>');
});

// GET /about → gửi file HTML có sẵn
app.get('/about', (req, res) => {
    res.sendFile(path.join(import.meta.dirname, 'public', 'about.html'));
});

// Bài 1. GET /contact → trang liên hệ
app.get('/contact', (req, res) => {
    res.sendFile(path.join(import.meta.dirname, 'public', 'contact.html'));
});

// GET /products?categoryId=1 → danh sách sản phẩm, lọc theo danh mục nếu có
app.get('/products', (req, res) => {
    const {categoryId} = req.query;
    if (categoryId === undefined) {
        return res.json(products);
    }
    const result = products.filter((p) => p.categoryId === Number(categoryId));
    res.json(result);
});

// Bài 3. GET /products/:id → chi tiết sản phẩm, kiểm tra ID, kèm danh mục
app.get('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!isValidId(id)) {
        return res.status(400).json({message: 'ID sản phẩm không hợp lệ'});
    }
    const product = products.find((p) => p.id === id);
    if (!product) {
        return res.status(404).json({message: 'Không tìm thấy sản phẩm'});
    }
    const category = categories.find((c) => c.id === product.categoryId);
    res.json({...product, category});
});

// GET /categories → danh sách danh mục
app.get('/categories', (req, res) => {
    res.json(categories);
});

// Bài 2. GET /categories/:id → chi tiết danh mục kèm sản phẩm
app.get('/categories/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!isValidId(id)) {
        return res.status(400).json({message: 'ID danh mục không hợp lệ'});
    }
    const category = categories.find((c) => c.id === id);
    if (!category) {
        return res.status(404).json({message: 'Không tìm thấy danh mục'});
    }
    const items = products.filter((p) => p.categoryId === id);
    res.json({...category, products: items});
});

// Bài 4. Mọi request không khớp route nào phía trên → 404 dạng JSON
app.use((req, res) => {
    res.status(404).json({message: `Không tìm thấy trang: ${req.method} ${req.originalUrl}`});
});

app.listen(PORT, () => {
    console.log(`MiniShop chạy tại http://localhost:${PORT}`);
});
