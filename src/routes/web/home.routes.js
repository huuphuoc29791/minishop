import {Router} from 'express';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {DATA_DIR} from '../../config/paths.js';
import {products} from '../../data/products.js';

const router = Router();

// GET / → trang chủ: thông tin cửa hàng + sản phẩm nổi bật
router.get('/', async (req, res) => {
    const text = await readFile(path.join(DATA_DIR, 'shop-info.json'), 'utf-8');
    const shop = JSON.parse(text);
    const featured = products.filter((p) => p.stock > 0).slice(0, 3);
    res.render('storefront/home', {title: 'Trang chủ', shop, featured});
});

router.get('/about', (req, res) => {
    res.render('storefront/about', {title: 'Giới thiệu'});
});

router.get('/contact', async (req, res) => {
    const text = await readFile(path.join(DATA_DIR, 'shop-info.json'), 'utf-8');
    res.render('storefront/contact', {title: 'Liên hệ', shop: JSON.parse(text)});
});

export default router;
