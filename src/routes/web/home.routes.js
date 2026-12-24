import {Router} from 'express';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {PUBLIC_DIR, DATA_DIR} from '../../config/paths.js';

const router = Router();

// GET / → đọc thông tin cửa hàng từ file JSON (bất đồng bộ)
router.get('/', async (req, res) => {
    const text = await readFile(path.join(DATA_DIR, 'shop-info.json'), 'utf-8');
    const shop = JSON.parse(text);
    res.send(`<h1>Chào mừng đến với ${shop.name}</h1><p>Hotline: ${shop.hotline}</p>`);
});

router.get('/about', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'about.html'));
});

router.get('/contact', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'contact.html'));
});

export default router;
