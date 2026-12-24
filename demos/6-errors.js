import express from 'express';
import {readFile} from 'node:fs/promises';

const app = express();

// Lỗi đồng bộ: throw trực tiếp trong handler
app.get('/sync-error', (req, res) => {
    throw new Error('Lỗi đồng bộ');
});

// Lỗi bất đồng bộ: Promise bị reject trong async handler
app.get('/async-error', async (req, res) => {
    const text = await readFile('khong-ton-tai.json', 'utf-8'); // file không có
    res.send(text);
});

// Lỗi chủ động: gọi next(error)
app.get('/next-error', (req, res, next) => {
    const error = new Error('Sản phẩm đã hết hàng');
    error.status = 409;
    next(error);
});

// Error middleware nhận cả 3 loại lỗi trên
app.use((err, req, res, next) => {
    res.status(err.status ?? 500).json({message: err.message});
});

app.listen(3001, () => console.log('Demo lỗi: http://localhost:3001'));
