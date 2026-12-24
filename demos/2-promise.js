import {readFile} from 'node:fs/promises';

// Promise: readFile trả về một "lời hứa" sẽ có kết quả trong tương lai
readFile('src/data/shop-info.json', 'utf-8')
    .then((text) => JSON.parse(text))
    .then((shop) => console.log('Promise →', shop.name))
    .catch((err) => console.error('Không đọc được file:', err.message));
