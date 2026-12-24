import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {DATA_DIR} from '../../config/paths.js';
import Product from '../../models/product.model.js';

const readShopInfo = async () => {
    const text = await readFile(path.join(DATA_DIR, 'shop-info.json'), 'utf-8');
    return JSON.parse(text);
};

// GET /
export const index = async (req, res) => {
    const [shop, featured] = await Promise.all([
        readShopInfo(),
        // 3 sản phẩm còn hàng, mới nhất trước
        Product.find({stock: {$gt: 0}}).sort({createdAt: -1}).limit(3),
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
