import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {DATA_DIR} from '../../config/paths.js';
import ProductModel from '../../models/product.model.js';

const readShopInfo = async () => {
    const text = await readFile(path.join(DATA_DIR, 'shop-info.json'), 'utf-8');
    return JSON.parse(text);
};

// GET /
export const index = async (req, res) => {
    const [shop, products] = await Promise.all([readShopInfo(), ProductModel.findAll()]);
    const featured = products.filter((p) => p.stock > 0).slice(0, 3);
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
