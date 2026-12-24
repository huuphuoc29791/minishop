import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {DATA_DIR} from '../../config/paths.js';
import {getFeaturedProducts} from '../../services/product.service.js';

const readShopInfo = async () => {
    const text = await readFile(path.join(DATA_DIR, 'shop-info.json'), 'utf-8');
    return JSON.parse(text);
};

// GET /
export const index = async (req, res) => {
    const [shop, featured] = await Promise.all([
        readShopInfo(),
        getFeaturedProducts(3),
    ]);
    res.render('storefront/home', {title: 'Trang chủ', shop, featured});
};

// GET /about
export const about = (req, res) => {
    res.render('storefront/about', {title: 'Giới thiệu'});
};

// GET /contact
export const contact = async (req, res) => {
    res.render('storefront/contact', {title: 'Liên hệ', shop: await readShopInfo()});
};
