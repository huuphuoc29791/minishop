import {readFile} from 'node:fs';

// Callback: truyền một hàm để Node.js gọi lại khi đọc file xong
readFile('src/data/shop-info.json', 'utf-8', (err, text) => {
    if (err) {
        console.error('Không đọc được file:', err.message);
        return;
    }
    const shop = JSON.parse(text);
    console.log('Callback →', shop.name);
});

console.log('Dòng này chạy TRƯỚC khi đọc file xong');
