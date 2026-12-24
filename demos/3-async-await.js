import {readFile} from 'node:fs/promises';

// async/await: viết code bất đồng bộ trông giống code tuần tự
const loadShopInfo = async () => {
    try {
        const text = await readFile('src/data/shop-info.json', 'utf-8');
        const shop = JSON.parse(text);
        console.log('Async/Await →', shop.name);
    } catch (err) {
        console.error('Không đọc được file:', err.message);
    }
};

loadShopInfo();
